/**
 * Layout of the 3D stage, shared by the scene setup and the canvas.
 *
 * Every model is scaled so its longest side is `shoeLength` world units and
 * centred at `shoeCenterY`; lights, shadows and the camera are placed for
 * that size. Change these together.
 */
export const STAGE = {
  /** Longest side of every model after normalisation (world units, ≈ 29 cm). */
  shoeLength: 2.2,
  /** Height of the model's centre. */
  shoeCenterY: -0.05,
  /** Ground plane that receives the soft contact shadow. */
  floorY: -0.72,
  /** Half-size of the key light's shadow area; covers the whole shoe. */
  shadowExtent: 1.4,
  camera: { position: [2.2, 0.85, 2.6] as [number, number, number], fov: 34 },
  /** Page colour behind the shoe. */
  background: "#F3F3F3",
} as const;
