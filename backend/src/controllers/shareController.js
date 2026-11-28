const Post = require('../models/Post');
const { CITIES } = require('../config/constants');
const asyncHandler = require('../utils/asyncHandler');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const cover = (url) =>
  url && url.includes('/upload/') ? url.replace('/upload/', '/upload/c_fill,w_1200,h_630,f_jpg,q_auto/') : url || '';

// GET /api/share/:id
const sharePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, status: { $ne: 'deleted' } });
  const client = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');
  if (!post) return res.redirect(client);

  const target = `${client}/posts/${post._id}`;
  const price = post.price === 0 ? 'مجاناً' : `${post.price.toLocaleString('en-US')} ${post.currency}`;
  const title = `${post.title} - ${price}`;
  const desc = `${CITIES[post.city] || ''}${post.district ? ' · ' + post.district : ''} | ${(post.description || '').slice(0, 120)}`;
  const image = cover(post.images?.[0]?.url);

  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="ar" dir="rtl"><head>
<meta charset="UTF-8">
<title>${esc(title)}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="سوق سوريا">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${image ? `<meta property="og:image" content="${esc(image)}">` : ''}
<meta property="og:url" content="${esc(target)}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
</head><body><a href="${esc(target)}">افتح الإعلان</a></body></html>`);
});

module.exports = { sharePost };