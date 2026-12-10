import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// vitest globals are off, so RTL can't auto-cleanup between tests
afterEach(cleanup);
