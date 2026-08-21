export interface PaymentMethod {
  id: number;
  title: string;
  image: string;
  state: number;
  value: string;
  type: number;
  demoimage?: string;
  demomemo?: string;
}
