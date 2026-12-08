export {
  randomWeighted,
}

type WeightedCountItem = {
  "weight": number
  "count": number
}

const {
  random,
  floor,
} = Math

function randomWeighted(
  weights: WeightedCountItem[]
) {
  const {length} = weights
  let sum = 0
  for (let w = length; w-->0;) {
    const {
      weight,
      count
    } = weights[w]

    if (weight && count)
      sum += weight*count
  }
  
  if (!sum)
    return

  const grab = random() * sum
  let agg = 0
  for (let wi = 0; wi < length; wi++) {
    const {
      weight,
      count
    } = weights[wi]
    , batchWeight = weight * count

    if (agg + batchWeight < grab) {
      agg += batchWeight
      continue
    }

    const index = floor((grab - agg) / weight)
    return {
      weight,
      /** index in the same weight group */
      index,
      /** index in original group */
      "w": wi,
    } 
  }

  //istanbul ignore next: fallback
  throw Error("Impossible")
}
