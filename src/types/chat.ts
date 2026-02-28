export type Msg = {
  id: string;
  side: "sent" | "received";
  text: string;
  time: string;
  delayMs: number;
};
