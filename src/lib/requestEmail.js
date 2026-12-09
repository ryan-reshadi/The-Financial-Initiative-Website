export function buildRequestEmail(form, labels) {
  const name = form.name.trim();
  const email = form.email.trim();
  const org = form.org.trim();
  const isWorkshop = form.program !== 'general';
  const preferredMonth = (form.preferredMonth || '').trim();
  const groupSize = String(form.groupSize ?? '').trim();
  const message = form.message.trim();

  const subject = isWorkshop
    ? `Workshop request — ${labels.programLabel} — ${name}`
    : `Get Involved — ${name}`;

  const lines = [`Name: ${name}`, `Email: ${email}`];
  if (org) lines.push(`Organization: ${org}`);
  if (isWorkshop) lines.push(`Program: ${labels.programLabel}`);
  if (isWorkshop && form.format !== 'no-preference') {
    lines.push(`Format: ${labels.formatLabel}`);
  }
  if (preferredMonth) lines.push(`Preferred month: ${preferredMonth}`);
  if (groupSize) lines.push(`Group size: ${groupSize}`);
  lines.push('', message);

  return { subject, body: lines.join('\r\n') };
}
