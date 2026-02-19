export function buildWhatsAppUrl(number: string, text: string) {
  const phone = number.replace(/\D/g, "");
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${phone}?text=${encodedText}`;
}

