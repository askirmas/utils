export {
  UncoveredError,
  uncoveredGlobalError
};

//@ts-expect-error For "cause" without override
class UncoveredError extends Error implements Require<Error, "cause"> {
}

const uncoveredGlobalError = new UncoveredError("Uncovered Global")
