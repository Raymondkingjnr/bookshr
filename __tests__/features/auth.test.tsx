import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import * as api from "@/features/auth/api";
import { useCurrentUser, useGoogleSignIn, useSignIn, useSignUp } from "@/features/auth/hooks";

vi.mock("@/features/auth/api");
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const router = { replace: vi.fn(), refresh: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {children}
  </QueryClientProvider>
);

const signUpInput = {
  fullName: "Ada Obi",
  email: "ada@x.com",
  password: "password1",
  state: "Lagos" as const,
  phone: "08012345678",
};

beforeEach(() => vi.clearAllMocks());

describe("auth hooks", () => {
  it("useCurrentUser returns the user from the API", async () => {
    vi.mocked(api.getCurrentUser).mockResolvedValue(null);
    const { result } = renderHook(useCurrentUser, { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeNull();
  });

  it("useSignIn sends the user to ?next on success", async () => {
    vi.mocked(api.signIn).mockResolvedValue({ id: "u1" } as never);
    const { result } = renderHook(() => useSignIn("/books/1"), { wrapper });
    await act(() => result.current.mutateAsync({ email: "a@b.com", password: "x" }));
    expect(router.replace).toHaveBeenCalledWith("/books/1");
    expect(toast.success).toHaveBeenCalledWith("Welcome back");
  });

  it("useSignIn toasts the error and stays put", async () => {
    vi.mocked(api.signIn).mockRejectedValue(new Error("Incorrect email or password."));
    const { result } = renderHook(() => useSignIn("/"), { wrapper });
    act(() => result.current.mutate({ email: "a@b.com", password: "x" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Incorrect email or password."));
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("useSignUp asks to confirm email when there is no session yet", async () => {
    vi.mocked(api.signUp).mockResolvedValue({ needsConfirmation: true });
    const { result } = renderHook(() => useSignUp("/clubs"), { wrapper });
    await act(() => result.current.mutateAsync(signUpInput));
    expect(api.signUp).toHaveBeenCalledWith(signUpInput, "/clubs");
    expect(toast.success).toHaveBeenCalledWith("Check your email to confirm your account");
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("useSignUp redirects when signed in straight away", async () => {
    vi.mocked(api.signUp).mockResolvedValue({ needsConfirmation: false });
    const { result } = renderHook(() => useSignUp("/clubs"), { wrapper });
    await act(() => result.current.mutateAsync(signUpInput));
    expect(router.replace).toHaveBeenCalledWith("/clubs");
  });

  it("useGoogleSignIn toasts on failure", async () => {
    vi.mocked(api.signInWithGoogle).mockRejectedValue(new Error("Provider is not enabled"));
    const { result } = renderHook(() => useGoogleSignIn("/"), { wrapper });
    act(() => result.current.mutate());
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Provider is not enabled"));
    expect(api.signInWithGoogle).toHaveBeenCalledWith("/");
  });
});
