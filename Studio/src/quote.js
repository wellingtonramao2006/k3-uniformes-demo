import {model,patterns,zones} from './catalog.js';

export function quoteURL(s, phone = '') {
 const recipient = String(phone).trim();
 if (!/^[1-9][0-9]{7,14}$/.test(recipient)) return '';
 const msg = [
  'Olá! Gostaria de um orçamento de uniforme.',
  model.name + ' / ' + patterns[s.pattern],
  ...Object.entries(zones).map(([key,label]) => label + ': ' + s[key])
 ];
 if (s.name) msg.push('Nome: ' + s.name);
 if (s.number) msg.push('Número: ' + s.number);
 if (s.crest) msg.push('Escudo personalizado (o arquivo não é anexado automaticamente).');
 msg.push('Vou anexar o PNG da prévia.');
 return 'https://wa.me/' + recipient + '?text=' + encodeURIComponent(msg.join('\n'));
}
