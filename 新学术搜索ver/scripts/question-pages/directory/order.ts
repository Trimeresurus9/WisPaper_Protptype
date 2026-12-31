import type { Section } from '../../../src/components/questions/routes';
import type { DirectoryList } from './read';

type Post = DirectoryList['posts'][number];
type Cluster = [string, RegExp];

// The public index has a title and a stable slug, but no verified publication
// date or popularity field. Slugs provide the same subject signals across locales.
const fields: Record<Exclude<Section, 'faq'>, Cluster[]> = {
  research: [
    ['health', /brain|cogniti|health|blood|disease|clinical|cancer|diets?|therapy|therapies|surgery|obesity|aging|neurol|antibiotic|medic|stress|anxiety|sleep|adhd|depress|acupuncture|life.span|eating|paralysis|生理|医疗|睡眠|饮食|健康/],
    ['climate', /climate|coral|carbon|environ|solar|forest|warming|ocean|drought|aquaponic|biodiversity|pollut|renewable|species|sustainab|sea.level|energy|气候|能源|生态/],
    ['engineering', /material|concrete|titanium|steel|industr|batter|vehicle|fuel|sensor|robot|manufactur|print|automot|plastic|engineer|quantum|工程|制造|材料/],
    ['ai', /\bai\b|llm|learning|artificial.intelligence|language.model|neural.network|hallucination|machine|nlp|multimodal|algorithm|chatbot|deepfake|模型|人工智能/],
    ['society', /financ|esg|politic|business|econom|school|educat|student|social|democra|journalis|polic|income|gender|inequality|cultur|market|investment|communit|trade|supply.chain|社会|经济/],
  ],
  'user-blog': [
    ['ocean', /ocean|air.sea|sea.surface|monsoon|typhoon|coastal|climate|heat.flux|kuroshio|cyclone|海洋|海气/],
    ['materials', /microscop|material|graphene|wse2|nanostructure|polymer|flame|二维材料/],
    ['health', /clinic|medical|brain|disease|health|coronary|therapy|cardia|hospital|patient|nursing|medicin|biomedical/],
    ['education', /literac|librar|educat|academi|teaching|school|university|课程|教学/],
    ['agents', /agent|repository|code.assistant|智能体/],
    ['ai', /llm|language.model|artificial.intelligence|machine.learning|transformer|salience.vector|speech|\bai\b|bert|generative|chatbot|语言模型/],
    ['networks', /network|soci|mobile|wireless|cellular|communication|connectivity|metro|twitter/],
  ],
  blog: [
    ['astronomy', /jwst|black.hole|gravitational|cosmolog|astronom|astrophys|黑洞|引力波|天文|星系|宇宙学/],
    ['world', /world|embodied|humanoid|robot|geometr|simulation|世界模型|机器人/],
    ['systems', /systems?|gpu|fsdp|cache|bandwidth|parallel|inference|efficien|attention|optimizer|training|serving|系统|训练|优化器/],
    ['vision', /vision|visual|multimodal|video|image|generation|3d|diffusion|图像|多模态|视觉/],
    ['agents', /agent|terminal|planning|search|tool|prompt|memory|reasoning|workflow|智能体|推理|提示词/],
  ],
};

function relevance(title: string, query: string) {
  const text = title.toLowerCase();
  if (text === query) return 4;
  if (text.startsWith(query)) return 3;
  if (text.includes(query)) return 2;
  const terms = query.split(/\s+/);
  return terms.filter(term => text.includes(term)).length / terms.length;
}

export function readingOrder(posts: Post[], section: Section, query: string, picks: ReadonlyMap<string, { id: string }>) {
  if (section === 'faq') return posts.map((post, order) => ({ ...post, order, cluster: undefined }));
  const rules = fields[section];
  const ranked = posts.map(post => {
    const featured = picks.get(post.href)?.id;
    const subject = (post.href.split('/')[3] + ' ' + post.title.replace(/^\[[^\]]+\]\s*/, '')).toLowerCase();
    const cluster = featured && featured !== 'picks' ? featured
      : rules.find(([, keywords]) => keywords.test(subject))?.[0] ?? 'other';
    return {
      ...post, cluster, priority: featured ? 1 : /^\d{4}\.\d+(v\d+)?$/.test(post.title) ? -1 : 0,
      match: query ? relevance(post.title, query) : 0,
    };
  });
  // Short, scannable titles break ties; the source order is stable for equal
  // scores. Interleave subjects within this page only, never move across pages.
  ranked.sort((a, b) => b.match - a.match || b.priority - a.priority || a.title.length - b.title.length);
  const groups = new Map<string, typeof ranked>();
  for (const post of ranked) {
    const queue = groups.get(post.cluster) ?? [];
    queue.push(post);
    groups.set(post.cluster, queue);
  }
  // Start with one from each field, then space each queue across the
  // page so the largest subject doesn't end up in one long block.
  const mixed = [...groups.values()].flatMap(queue =>
    queue.map((post, i) => ({ ...post, position: i / queue.length })));
  mixed.sort((a, b) => b.match - a.match || a.position - b.position);
  return mixed.map(({ href, title, cluster }, order) => ({ href, title, cluster, order }));
}
