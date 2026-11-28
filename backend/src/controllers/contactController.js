const ContactRequest = require('../models/ContactRequest');
const Post = require('../models/Post');
const User = require('../models/User');
const { sendPushNotification } = require('../services/notificationService');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// إخفاء رقم الهاتف ما لم يكن الطلب مقبولاً
const hidePhone = (doc, field) => {
  const o = doc.toObject();
  if (o.status !== 'accepted' && o[field]) delete o[field].phone;
  return o;
};

const requestContact = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'الإعلان غير موجود');
  if (post.status !== 'active') throw new ApiError(400, 'هذا الإعلان لم يعد متاحاً');
  if (post.sellerId.toString() === req.user._id.toString())
    throw new ApiError(400, 'لا يمكنك التواصل مع نفسك');

  const exists = await ContactRequest.findOne({ postId: post._id, buyerId: req.user._id });
  if (exists) throw new ApiError(409, 'لقد قمت بطلب التواصل لهذا الإعلان مسبقاً');

  const cr = await ContactRequest.create({
    postId: post._id, buyerId: req.user._id, sellerId: post.sellerId, message: req.body.message
  });
  await Post.findByIdAndUpdate(post._id, { $inc: { contactsCount: 1 } });
  await sendPushNotification(post.sellerId, 'طلب تواصل جديد 📩',
    `${req.user.name} مهتم بإعلانك «${post.title}»`, { type: 'request', link: '/requests' });
  res.status(201).json(new ApiResponse(201, cr, 'تم إرسال طلب التواصل بنجاح'));
});

const getReceivedRequests = asyncHandler(async (req, res) => {
  const list = await ContactRequest.find({ sellerId: req.user._id })
    .populate('buyerId', 'name avatar rating city phone isPhoneVerified')    .populate('postId', 'title price images status').sort('-createdAt');
  res.status(200).json(new ApiResponse(200, list.map((r) => hidePhone(r, 'buyerId')),
    'تم جلب طلبات التواصل الواردة بنجاح'));
});

const getSentRequests = asyncHandler(async (req, res) => {
  const list = await ContactRequest.find({ buyerId: req.user._id })
    .populate('sellerId', 'name avatar rating city phone isPhoneVerified')    .populate('postId', 'title price images status').sort('-createdAt');
  res.status(200).json(new ApiResponse(200, list.map((r) => hidePhone(r, 'sellerId')),
    'تم جلب طلبات التواصل الصادرة بنجاح'));
});

const loadOwnPending = async (req) => {
  const r = await ContactRequest.findById(req.params.id);
  if (!r) throw new ApiError(404, 'الطلب غير موجود');
  if (r.sellerId.toString() !== req.user._id.toString()) throw new ApiError(403, 'غير مصرح لك');
  if (r.status !== 'pending') throw new ApiError(400, 'تم معالجة هذا الطلب مسبقاً');
  return r;
};

const acceptRequest = asyncHandler(async (req, res) => {
  const request = await loadOwnPending(req);
  const [buyer, seller, post] = await Promise.all([
    User.findById(request.buyerId), User.findById(request.sellerId),
    Post.findById(request.postId).select('title')
  ]);
  request.status = 'accepted';
  request.contactRevealedAt = new Date();
  await request.save();
  await sendPushNotification(request.buyerId, 'وافق البائع على التواصل 🎉',
    `وافق ${seller.name} على طلبك بخصوص «${post?.title || 'الإعلان'}»، تواصل معه الآن`,
    { type: 'accepted', link: post ? `/posts/${request.postId}` : '/requests' });
  const c = (u) => ({ name: u.name, phone: u.phone, email: u.email });
  res.status(200).json(new ApiResponse(200,
    { request, buyerContact: c(buyer), sellerContact: c(seller) },
    'تم قبول طلب التواصل. تم كشف معلومات الاتصال.'));
});

const rejectRequest = asyncHandler(async (req, res) => {
  const request = await loadOwnPending(req);
  const post = await Post.findById(request.postId).select('title');
  request.status = 'rejected';
  await request.save();
  await sendPushNotification(request.buyerId, 'اعتذر البائع',
    `لم يتم قبول طلبك بخصوص «${post?.title || 'الإعلان'}»`, { type: 'rejected', link: '/requests' });
  res.status(200).json(new ApiResponse(200, request, 'تم رفض طلب التواصل'));
});

// PUT /api/contact-requests/:id/deal   body: { answer: 'yes' }
// متاح لأي طرف بعد القبول مباشرة (بدون انتظار)
const answerDeal = asyncHandler(async (req, res) => {
  const { answer } = req.body;
  if (!['yes', 'no'].includes(answer)) throw new ApiError(400, 'الجواب غير صحيح');

  const r = await ContactRequest.findById(req.params.id);
  if (!r) throw new ApiError(404, 'الطلب غير موجود');

  const me = req.user._id.toString();
  const isSeller = r.sellerId.toString() === me;
  const isBuyer = r.buyerId.toString() === me;
  if (!isSeller && !isBuyer) throw new ApiError(403, 'غير مصرح لك');
  if (r.status !== 'accepted') throw new ApiError(400, 'الصفقة بتبدأ بعد قبول طلب التواصل');

  const field = isSeller ? 'sellerDeal' : 'buyerDeal';
  if (r[field]) throw new ApiError(409, 'لقد جاوبت على هذا السؤال مسبقاً');

  r[field] = answer;
  await r.save();

  if (answer === 'yes') {
    const post = await Post.findById(r.postId);
    if (post) {
      if (isSeller) {
        // البائع هو صاحب الإعلان: جوابه بيحسم، وبيحدد مين المشتري
        if (['active', 'reserved'].includes(post.status)) {
          post.status = 'sold';
          await post.save();
        }
        await sendPushNotification(r.buyerId, 'تمت الصفقة ✅',
          `${req.user.name} علّم «${post.title}» كمُباع لك. إذا تعاملتوا، قيّمه!`,
          { type: 'accepted', link: '/requests?tab=sent' });
      } else {
        // المشتري: ما منغيّر الإعلان، منبلّغ البائع ليأكد هو
        await sendPushNotification(r.sellerId, 'المشتري أكد الصفقة 🤝',
          `${req.user.name} بيقول إنو اشترى «${post.title}». علّمو مُباع بضغطة.`,
          { type: 'info', link: '/requests' });
      }
    }
  }

  res.status(200).json(new ApiResponse(200, r, 'تم تسجيل جوابك، شكراً'));
});

module.exports = {
  requestContact, getReceivedRequests, getSentRequests, acceptRequest, rejectRequest, answerDeal
};