// The Freelo emails. Short on purpose: one message, the safety points, one button.
export type Kind = 'chosen' | 'offer' | 'yes' | 'reserved' | 'remind_giver' | 'remind_taker' | 'done_giver' | 'done_taker';
export type Job = { from?: string; email: string; kind: Kind; title: string; request: number; pk?: boolean; faith?: boolean };
type Text = { head: string; line: string; safe?: 'giver' | 'taker'; next?: string; button?: string; share?: boolean; urdu: string };

const HOME = 'https://freelo-rho.vercel.app/';
const MEET = 'Meet in a public place, in daylight, and take someone with you.';
const SAFE = {
  taker: [MEET, 'Check the item before you take it.', 'Keep your home address and bank details private.', '<b>Want delivery?</b> You pay only the courier, when the item arrives. Never send money in advance.'],
  giver: [MEET, 'Keep your home address and bank details private.', '<b>If they want delivery,</b> they book the courier and pay for it. You only hand over the item.'],
};
const RESERVED: Text = {
  head: 'Your item is reserved', line: 'You chose someone for it. Open the chat and agree on a time and place.', safe: 'giver',
  next: 'After you give it, tap <b>Mark as given</b> in the chat.', button: 'Open the chat',
  urdu: 'آپ کی چیز کسی کے لیے رکھ دی گئی ہے۔ دن میں عوامی جگہ پر ملیں، اور دینے کے بعد "دے دی" کا نشان لگائیں۔',
};
const TEXT: Record<Kind, Text> = {
  chosen: {
    head: 'You were chosen', line: 'Good news, the giver chose you for this item. Open the chat and agree on a time and place.', safe: 'taker',
    next: 'After you get it, tap <b>I got it</b> in the chat.', button: 'Open the chat',
    urdu: 'خوشخبری! یہ چیز آپ کو ملے گی۔ دن میں عوامی جگہ پر ملیں، اور پہلے سے کبھی پیسے نہ بھیجیں۔',
  },
  reserved: RESERVED,
  yes: { ...RESERVED, head: 'They said yes to your item', line: 'It is reserved for them now. Open the chat and agree on a time and place.' },
  offer: {
    head: 'Someone has what you need', line: 'A neighbour wants to give you this item. Look at it and say yes or no. Your name is hidden until you say yes.', button: 'See the offer',
    urdu: 'کوئی آپ کو یہ چیز دینا چاہتا ہے۔ اسے دیکھیں اور ہاں یا نہیں کہیں۔',
  },
  remind_giver: {
    head: 'Did you give it?', line: 'This item is still reserved. If you gave it, please tap <b>Mark as given</b>. If not, open the chat and agree on a time.', button: 'Open the chat',
    urdu: 'کیا آپ نے چیز دے دی؟ اگر ہاں، تو "دے دی" کا نشان لگائیں۔',
  },
  remind_taker: {
    head: 'Did you get it?', line: 'This item is still reserved for you. If you got it, please tap <b>I got it</b>. If not, open the chat and agree on a time.', button: 'Open the chat',
    urdu: 'کیا آپ کو چیز مل گئی؟ اگر ہاں، تو "مجھے مل گئی" دبائیں۔',
  },
  done_giver: {
    head: 'Your item found a home', line: 'Congratulations and thank you. Because of you, someone has what they needed.', share: true,
    urdu: 'مبارک ہو! آپ کی وجہ سے کسی کی ضرورت پوری ہوئی۔ Freelo کے بارے میں دوسروں کو بھی بتائیں۔',
  },
  done_taker: {
    head: 'Congratulations on your item', line: 'We are happy it reached you. Please confirm it in the chat and thank the giver.', button: 'Open the chat', share: true,
    urdu: 'مبارک ہو! چیٹ میں تصدیق کریں اور دینے والے کا شکریہ ادا کریں۔ Freelo کے بارے میں دوسروں کو بھی بتائیں۔',
  },
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const plain = (s: string) => s.replace(/<\/?b>/g, '');
// people write the titles, so web addresses are taken out and line breaks can not get in
const clean = (s: string) =>
  s.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/(https?:\/\/|www\.)\S+/gi, '').replace(/\S+\.(com|net|org|pk|io|app|xyz|info|link|me|ru|top)\S*/gi, '').trim().slice(0, 80) || 'Your item';

export function build(job: Job) {
  const t = TEXT[job.kind];
  if (!t) return null;
  const title = clean(String(job.title ?? ''));
  const url = HOME + '?from=email#/' + (job.kind === 'offer' ? 'offers' : 'chat/' + Number(job.request));
  const ask = `${job.faith ? 'Telling others about something good is sadqa too.' : 'One small post can help many more people.'} Please write a few words about Freelo on your social media.`;
  const words = 'I used Freelo to pass on a good thing for free. No money involved. You can give or find things near you: ' + HOME + '?from=share';
  const links = [
    ['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(words)],
    ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(HOME + '?from=share')],
    ['X', 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(words)],
  ];
  const list = t.safe ? SAFE[t.safe] : [];
  const text = [t.head, title, plain(t.line), list.length ? 'Stay safe:\n' + list.map((x) => '- ' + plain(x)).join('\n') : '', t.next ? plain(t.next) : '', t.button ? `${t.button}: ${url}` : '', t.share ? ask + '\n' + links.map(([n, l]) => `${n}: ${l}`).join('\n') : '', job.pk ? t.urdu : '', 'Freelo is free. Give what you don\'t use, find what you need.'].filter(Boolean).join('\n\n');
  const p = (x: string, more = '') => `<p style="margin:0 0 14px;${more}">${x}</p>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f6f7f3"><div style="max-width:480px;margin:0 auto;padding:24px 16px;font:16px/1.55 -apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1b2621">
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td><img src="${HOME}icon-192.png" width="30" height="30" alt="" style="display:block;border-radius:7px"></td><td style="padding-left:9px;font-weight:700;font-size:18px;color:#24503f">Freelo</td></tr></table>
<div style="background:#ffffff;border:1px solid #dde3de;border-radius:12px;padding:22px 20px 8px;margin:14px 0">
<h1 style="font-size:23px;line-height:1.25;margin:0 0 4px">${esc(t.head)}</h1>
${p(esc(title), 'font-weight:700;color:#24503f')}
${p(t.line)}
${list.length ? `<div style="background:#eaf2ec;border-radius:10px;padding:14px 16px 6px;margin:0 0 14px"><b style="color:#24503f">Stay safe</b><ul style="margin:6px 0 8px;padding-left:18px;font-size:15px">${list.map((x) => `<li style="margin:0 0 5px">${x}</li>`).join('')}</ul></div>` : ''}
${t.next ? p(t.next) : ''}
${t.button ? p(`<a href="${esc(url)}" style="display:inline-block;background:#24503f;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px">${esc(t.button)}</a>`, 'margin-top:18px') : ''}
${t.share ? p(ask) + p(links.map(([n, l]) => `<a href="${esc(l)}" style="display:inline-block;border:1px solid #24503f;color:#24503f;text-decoration:none;font-weight:700;padding:8px 14px;border-radius:8px;margin:0 6px 6px 0">${n}</a>`).join('')) : ''}
${job.pk ? `<p dir="rtl" lang="ur" style="margin:4px 0 14px;padding-top:12px;border-top:1px solid #dde3de;line-height:2">${esc(t.urdu)}</p>` : ''}
</div>
<p style="margin:0;font-size:13px;color:#56635d">You get this email because of a handover on Freelo. Freelo never asks for money, passwords or codes.</p></div></body></html>`;
  return { subject: `${t.head}: ${title}`, text, html };
}
