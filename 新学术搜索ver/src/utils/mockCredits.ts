import { useEffect, useRef, useState } from 'react';

export const IMAGE_PPTX_DOWNLOAD_COST = 10_000;
export const agentCreditState = (credits: number) => credits <= 0 ? 'empty' : credits < 10000 ? 'low' : 'ok';

interface Wallet {
  credits: number;
  paidDownloadIds: string[];
  revision: number;
}

const initialWallet: Wallet = { credits: 50_000, paidDownloadIds: [], revision: 0 };
type Change = (wallet: Wallet) => Wallet;

// One read/write transaction serializes balance changes and result purchases across tabs.
async function accessWallet(databaseName: string, change?: Change): Promise<Wallet> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(databaseName, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('account');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  try {
    return await new Promise<Wallet>((resolve, reject) => {
      const tx = db.transaction('account', change ? 'readwrite' : 'readonly');
      const store = tx.objectStore('account');
      const read = store.get('wallet');
      let result: Wallet;
      let failure: unknown;

      read.onsuccess = () => {
        const current: Wallet = read.result ?? initialWallet;
        try {
          result = change ? change(current) : current;
          if (result !== current) {
            result = { ...result, revision: current.revision + 1 };
            store.put(result, 'wallet');
          }
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(failure ?? tx.error);
    });
  } finally {
    db.close();
  }
}

export class InsufficientCredits extends Error {}

export function useMockCredits(brand: 'wispaper' | 'qiewen' = 'wispaper') {
  const databaseName = brand + '-mock-credits';
  const [wallet, setWallet] = useState(initialWallet);
  const [ready, setReady] = useState(false);
  const channel = useRef<BroadcastChannel | null>(null);

  function receive(next: Wallet) {
    setWallet(current => next.revision >= current.revision ? next : current);
  }

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void accessWallet(databaseName).then(next => { if (active) receive(next); }).catch(() => {}).finally(() => { if (active) setReady(true); });
    };
    const updates = typeof BroadcastChannel === 'function' ? new BroadcastChannel(databaseName) : null;
    if (updates) updates.onmessage = refresh;
    channel.current = updates;
    window.addEventListener('focus', refresh);
    refresh();
    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
      channel.current = null;
      updates?.close();
    };
  }, [databaseName]);

  async function save(change: Change) {
    const next = await accessWallet(databaseName, change);
    receive(next);
    channel.current?.postMessage(next.revision);
  }

  function setCredits(credits: number) {
    void save(current => ({ ...current, credits })).catch(() => {
      // The existing console can still simulate balances if browser storage is unavailable.
      setWallet(current => ({ ...current, credits }));
    });
  }

  async function payForDownload(id: string, cost = IMAGE_PPTX_DOWNLOAD_COST) {
    try {
      await save(current => {
        if (current.paidDownloadIds.includes(id)) return current;
        if (current.credits < cost) {
          throw new InsufficientCredits(`积分不足，下载需要 ${cost.toLocaleString('zh-CN')} Credits，当前余额为 ${current.credits.toLocaleString('zh-CN')} Credits。`);
        }
        return {
          ...current,
          credits: current.credits - cost,
          paidDownloadIds: [...current.paidDownloadIds, id],
        };
      });
    } catch (error) {
      if (error instanceof InsufficientCredits) throw error;
      throw new Error('无法保存下载记录，请检查浏览器存储后重试。');
    }
  }

  return { credits: wallet.credits, ready, setCredits, isDownloadPaid: (id: string) => wallet.paidDownloadIds.includes(id), payForDownload };
}
