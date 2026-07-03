/**
 * Similarity transform (uniform scale + rotation + translation) derived
 * in closed form from two point correspondences, using complex-number
 * arithmetic.
 *
 * A similarity transform can be written as f(z) = m*z + c where z, m, c
 * are complex numbers: m encodes scale (|m|) and rotation (arg(m)), and
 * c is the translation.
 *
 * Given two source points a1,a2 and their matching target points b1,b2:
 *   f(a1) = b1  =>  m*a1 + c = b1
 *   f(a2) = b2  =>  m*a2 + c = b2
 * Subtracting eliminates c:
 *   m = (b2 - b1) / (a2 - a1)
 * and then:
 *   c = b1 - m*a1
 */

export interface Point {
  x: number;
  y: number;
}

export interface SimilarityTransform {
  scale: number;
  rotation: number; // radians
  tx: number;
  ty: number;
}

interface Complex {
  re: number;
  im: number;
}

function toComplex(p: Point): Complex {
  return { re: p.x, im: p.y };
}

function sub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

function mul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

function div(a: Complex, b: Complex): Complex {
  const denom = b.re * b.re + b.im * b.im;
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
}

/**
 * Derive the similarity transform mapping a1->b1 and a2->b2 exactly.
 */
export function computeSimilarityTransform(
  a1: Point,
  a2: Point,
  b1: Point,
  b2: Point
): SimilarityTransform {
  const A1 = toComplex(a1);
  const A2 = toComplex(a2);
  const B1 = toComplex(b1);
  const B2 = toComplex(b2);

  const m = div(sub(B2, B1), sub(A2, A1));
  const c = sub(B1, mul(m, A1));

  return {
    scale: Math.sqrt(m.re * m.re + m.im * m.im),
    rotation: Math.atan2(m.im, m.re),
    tx: c.re,
    ty: c.im,
  };
}

/**
 * Apply a similarity transform to a point: p' = m*p + c
 * where m = scale * (cos(rotation) + i*sin(rotation)).
 */
export function applyTransform(p: Point, t: SimilarityTransform): Point {
  const mRe = t.scale * Math.cos(t.rotation);
  const mIm = t.scale * Math.sin(t.rotation);
  return {
    x: mRe * p.x - mIm * p.y + t.tx,
    y: mIm * p.x + mRe * p.y + t.ty,
  };
}
