import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// without `globals: true` RTL doesn't unmount between tests on its own
afterEach(cleanup);
