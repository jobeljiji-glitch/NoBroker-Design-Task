/** R3: how many photos a pickup/return check asks for, and which owner photo each one matches. */
import type { Item } from '../../domain/types'

const THREE = new Set<Item['category']>(['tools', 'electronics', 'outdoors'])
const LABELS = ['Front', 'Accessories laid out', 'Label or any marks']

/** Sample photos that closely match the owner's originals (desktop / no camera). */
const SAMPLES: Record<string, string[]> = {
  drill: ['img/items/drill-pickup-1.webp', 'img/items/drill-pickup-2.webp', 'img/items/drill-pickup-3.webp'],
}
const RETURN_SAMPLES: Record<string, string[]> = {
  drill: ['img/items/drill-return-1.webp', 'img/items/drill-pickup-2.webp', 'img/items/drill-pickup-3.webp'],
}

export interface PhotoSlot { slot: 'front' | 'accessories' | 'label'; label: string; ghost?: string; sample?: string }

/** Books, games and small items: 1 photo. Tools, electronics, outdoor gear: 3. */
export function photoSlots(item: Item, kind: 'pickup' | 'return' = 'pickup'): PhotoSlot[] {
  const n = THREE.has(item.category) ? 3 : 1
  const samples = (kind === 'return' ? RETURN_SAMPLES : SAMPLES)[item.id]
  return Array.from({ length: n }, (_, i) => ({
    slot: (['front', 'accessories', 'label'] as const)[i],
    label: n === 1 ? 'Front' : LABELS[i],
    ghost: item.photos[i] ?? item.photos[0],
    sample: samples?.[i] ?? item.photos[i] ?? item.photos[0],
  }))
}
