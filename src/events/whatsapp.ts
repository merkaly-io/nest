// Command on merkaly.signals
export const WHATSAPP_SEND = 'whatsapp.send';

export interface WhatsappTemplate {
  name: string; // approved in the WhatsApp account, e.g. sale_paid
  language: string; // template language code, e.g. pt_BR
  body?: string[]; // values of the text variables {{1}}, {{2}}..., in order, one line each
  button?: string; // end of the url of the template button (its only variable)
}

// The id and organization travel in the envelope
export interface WhatsappSendData {
  to: string; // E.164, e.g. +5511987654321
  template: WhatsappTemplate;
}
