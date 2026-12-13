export {
  UncoveredError
};

//@ts-expect-error For "cause" without override
class UncoveredError extends Error implements Require<Error, "cause"> {
}
