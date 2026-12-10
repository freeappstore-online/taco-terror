export type CustomerType = "normal" | "creepy";
export type TacoOrder = "beef" | "chicken" | "veggie" | "fish";

export interface Customer {
  id: string;
  type: CustomerType;
  name: string;
  emoji: string;
  order: TacoOrder;
  patience: number; // 0-100
  maxPatience: number;
  lane: number; // 0-2
  x: number; // 0-100 percentage across lane
  speed: number;
  arrived: boolean;
  served: boolean;
  left: boolean;
  spawnTime: number;
}

export interface GameState {
  score: number;
  lives: number;
  level: number;
  combo: number;
  customers: Customer[];
  gamePhase: "idle" | "playing" | "gameover";
  timeElapsed: number;
  selectedTaco: TacoOrder | null;
}

export interface HighScore {
  score: number;
  level: number;
  date: string;
}

export const TACO_ORDERS: TacoOrder[] = ["beef", "chicken", "veggie", "fish"];

export const TACO_EMOJI: Record<TacoOrder, string> = {
  beef: "🌮",
  chicken: "🌯",
  veggie: "🥙",
  fish: "🐟",
};

export const TACO_LABEL: Record<TacoOrder, string> = {
  beef: "Beef Taco",
  chicken: "Chicken Wrap",
  veggie: "Veggie Bowl",
  fish: "Fish Taco",
};
