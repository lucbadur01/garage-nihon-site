// Dados de contato reais. Fonte: site atual (garagenihon.com.br) e o dono da loja.
export const WHATSAPP_NUMBER = '5519998085212';
export const WHATSAPP_DISPLAY = '(19) 99808-5212';

export function whatsappUrl(service?: string) {
  const text = service
    ? `Olá! Acabei de acessar o site da Garage Nihon e gostaria de um orçamento de ${service}.`
    : 'Olá! Acabei de acessar o site da Garage Nihon e gostaria de um orçamento.';
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(text)}`;
}

export const ADDRESS = {
  street: 'Av. Brasil, 1923',
  district: 'Jardim Brasil',
  city: 'Campinas/SP',
  mapUrl: 'https://goo.gl/maps/8FUxuGG8vqvmWh4Z9',
};

export const HOURS = [
  { days: 'Segunda a sexta', time: '8h às 18h' },
  { days: 'Sábado', time: '8h às 13h' },
];
