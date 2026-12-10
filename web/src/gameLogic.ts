import type { Customer, TacoOrder } from "./types";
import { TACO_ORDERS } from "./types";

const NORMAL_NAMES = [
  "Maria", "Jake", "Priya", "Carlos", "Zoe",
  "Ben", "Fatima", "Luca", "Aisha", "Tom",
  "Mei", "Oscar", "Nadia", "Sam", "Ella",
];

const NORMAL_EMOJIS = ["😊", "🙂", "😄", "😁", "🤩", "😋", "🥰", "😎", "🤗", "😀"];

const CREEPY_NAMES = [
  "???", "The Stranger", "It", "Unknown", "Shadow",
  "Void", "Glitch", "Error", "NaN", "NULL",
];

const CREEPY_EMOJIS = ["👁️", "🕷️", "👻", "💀", "🤡", "👽", "🕵️", "🫥", "😶‍🌫️", "🧟"];

let customerIdCounter = 0;

export function generateCustomer(level: number, laneCount: number): Customer {
  const isCreepy = Math.random() < Math.min(0.15 + level * 0.04, 0.45);
  const id = `customer-${++customerIdCounter}-${Date.now()}`;
  const order = TACO_ORDERS[Math.floor(Math.random() * TACO_ORDERS.length)] as TacoOrder;
  const lane = Math.floor(Math.random() * laneCount);

  // Speed increases with level
  const baseSpeed = 0.3 + level * 0.08;
  const speed = baseSpeed + Math.random() * 0.2;

  // Patience decreases with level
  const maxPatience = Math.max(8000 - level * 400, 3000);

  if (isCreepy) {
    const idx = Math.floor(Math.random() * CREEPY_NAMES.length);
    return {
      id,
      type: "creepy",
      name: CREEPY_NAMES[idx],
      emoji: CREEPY_EMOJIS[idx],
      order,
      patience: maxPatience,
      maxPatience,
      lane,
      x: 0,
      speed,
      arrived: false,
      served: false,
      left: false,
      spawnTime: Date.now(),
    };
  } else {
    const idx = Math.floor(Math.random() * NORMAL_NAMES.length);
    return {
      id,
      type: "normal",
      name: NORMAL_NAMES[idx],
      emoji: NORMAL_EMOJIS[idx],
      order,
      patience: maxPatience,
      maxPatience,
      lane,
      x: 0,
      speed,
      arrived: false,
      served: false,
      left: false,
      spawnTime: Date.now(),
    };
  }
}

export function getSpawnInterval(level: number): number {
  return Math.max(3500 - level * 200, 1200);
}

export function getScoreForServe(customer: Customer, combo: number): number {
  const patienceBonus = Math.floor((customer.patience / customer.maxPatience) * 50);
  const comboBonus = combo * 10;
  return 100 + patienceBonus + comboBonus;
}

export function getLevelFromScore(score: number): number {
  return Math.floor(score / 500) + 1;
}
