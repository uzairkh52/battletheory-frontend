export const FALLBACK_BATTLE_IMG =
  'https://images.unsplash.com/photo-1579965101323-8832a84a6b57?w=600&auto=format&fit=crop&q=60';
export const FALLBACK_ARTICLE_IMG =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=600&auto=format&fit=crop&q=60';

export const ERA_LABELS: Record<string, string> = {
  ww1: 'WWI',
  ww2: 'WWII',
  'cold-war': 'Cold War',
  modern: 'Modern',
};

export const eraLabel = (e?: string) => (e ? ERA_LABELS[e] || e.toUpperCase() : '');

export const stripHtml = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#8217;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
};

export const hasImage = (item: any) => {
  const img = item?.image || item?.featuredImage || item?.thumbnail || '';
  return typeof img === 'string' && img.trim() !== '';
};

export const getArticleImage = (article: any) =>
  article?.image || article?.featuredImage || article?.thumbnail || FALLBACK_ARTICLE_IMG;

export const getArticleCategory = (article: any) =>
  typeof article?.category === 'object' && article?.category !== null
    ? article.category.name
    : article?.category || 'WWII / DOCTRINE';

export const getArticleVideoUrl = (article: any): string | null => {
  const raw =
    article?.videoUrl ||
    article?.video_url ||
    article?.youtubeUrl ||
    article?.youtube_url ||
    article?.relatedVideoUrl ||
    (typeof article?.video === 'string' ? article.video : article?.video?.url) ||
    (typeof article?.relatedVideo === 'string' ? article.relatedVideo : article?.relatedVideo?.url) ||
    '';

  if (typeof raw === 'string' && raw.trim() !== '') {
    return raw.trim();
  }

  const videoId = article?.videoId || article?.youtubeId || article?.video?.youtubeId;
  if (typeof videoId === 'string' && videoId.trim() !== '') {
    return `https://www.youtube.com/watch?v=${videoId.trim()}`;
  }

  return null;
};

export const getYouTubeEmbedUrl = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        return `https://www.youtube.com/embed/${parts[embedIdx + 1]}`;
      }
    }
  } catch {
    return null;
  }
  return null;
};

export const isDirectVideoFile = (url: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
