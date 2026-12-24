const phonePattern = /^01[0125]\d{8}$/;

export function normalizePhone(value: string) {
  let phone = String(value || "").replace(/[\s\-().]/g, "");
  if (phone.startsWith("+")) phone = phone.slice(1);
  if (phone.startsWith("00")) phone = phone.slice(2);
  if (phone.startsWith("20") && phone.length === 12) phone = `0${phone.slice(2)}`;
  return phone;
}

export function egyptianMobile(value: string) {
  const phone = normalizePhone(value);
  return phonePattern.test(phone) ? phone : "";
}

export function whatsAppLink(phone: string, text: string) {
  const local = normalizePhone(phone);
  const international = local.startsWith("0") ? `2${local}` : local;
  return `https://wa.me/${international}?text=${encodeURIComponent(text)}`;
}

export function smsLink(phone: string, text: string) {
  const local = normalizePhone(phone);
  return `sms:${local}?body=${encodeURIComponent(text)}`;
}
