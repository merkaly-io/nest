// AliExpress DS status, push 53
export type AliexpressOrderStatus =
  | 'OrderCreated'
  | 'PaymentAuthorized'
  | 'paymentFailedEvent' // casing as sent by AliExpress
  | 'OrderShipped'
  | 'OrderConfirmed'
  | 'OrderClosed';
