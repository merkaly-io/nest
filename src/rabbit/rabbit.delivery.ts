export interface QueueDelivery {
  queue: string; // merkaly.<service>-<work>
  retries: number; // max transient failures before the .dlq
}

const deliveries = new WeakMap<object, QueueDelivery>(); // set by the consuming server, internal

export const rememberDelivery = (message: object, delivery: QueueDelivery) =>
  deliveries.set(message, delivery);

export const deliveryOf = (message: object): QueueDelivery | undefined => deliveries.get(message);
