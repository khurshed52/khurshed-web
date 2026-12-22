"use client";

import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome-message",
  role: "assistant",
  content:
    "Hello 👋\n\nI'm trained only on Khurshed's portfolio and resume.\n\nI can help you understand his experience, projects, and compare his skills to your job.",
};

export default function AIRecruiterChat() {
  const router = useRouter();
  const pathname = usePathname();

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  function createMessage(
    role: ChatMessage["role"],
    content: string,
  ): ChatMessage {
    return {
      id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      role,
      content,
    };
  }

async function sendQuestion(message: string) {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isLoading) {
      return;
    }

    const userMessage = createMessage("user", trimmedMessage);
    const assistantMessage = createMessage("assistant", "");

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setQuestion("");
    setIsLoading(true);
    setIsThinking(true);

    let receivedText = "";
    let displayedText = "";
    let assistantAdded = false;
    let streamFinished = false;

    const wait = (milliseconds: number) =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, milliseconds);
      });

    const updateAssistantMessage = (content: string) => {
      if (!assistantAdded) {
        assistantAdded = true;
        setIsThinking(false);

        setMessages((currentMessages) => [
          ...currentMessages,
          {
            ...assistantMessage,
            content,
          },
        ]);

        return;
      }

      setMessages((currentMessages) =>
        currentMessages.map((currentMessage) =>
          currentMessage.id === assistantMessage.id
            ? {
                ...currentMessage,
                content,
              }
            : currentMessage,
        ),
      );
    };

    const typingPromise = (async () => {
      while (!streamFinished || displayedText.length < receivedText.length) {
        if (displayedText.length >= receivedText.length) {
          await wait(12);
          continue;
        }

        const remainingCharacters = receivedText.length - displayedText.length;
        const charactersPerFrame = Math.min(
          8,
          Math.max(1, Math.ceil(remainingCharacters / 24)),
        );

        displayedText = receivedText.slice(
          0,
          displayedText.length + charactersPerFrame,
        );

        updateAssistantMessage(displayedText);
        await wait(18);
      }
    })();

    try {
      const response = await fetch("/api/ai-recruiter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedMessage,
        }),
      });

      if (!response.ok) {
        let errorMessage = "The AI recruiter could not answer right now.";

        try {
          const errorData = (await response.json()) as {
            error?: string;
          };

          errorMessage = errorData.error || errorMessage;
        } catch {
          // Keep the fallback message when the response is not JSON.
        }

        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("Your browser could not read the AI response stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          break;
        }

        const chunk = decoder.decode(value, {
          stream: true,
        });

        if (chunk) {
          receivedText += chunk;
        }
      }

      const finalChunk = decoder.decode();

      if (finalChunk) {
        receivedText += finalChunk;
      }

      if (!receivedText.trim()) {
        throw new Error("Gemini returned an empty response. Please try again.");
      }

      streamFinished = true;
      await typingPromise;
    } catch (error) {
      streamFinished = true;
      await typingPromise;

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setIsThinking(false);

      if (assistantAdded) {
        const finalContent = displayedText.trim()
          ? `${displayedText}\n\n${errorMessage}`
          : errorMessage;

        setMessages((currentMessages) =>
          currentMessages.map((currentMessage) =>
            currentMessage.id === assistantMessage.id
              ? {
                  ...currentMessage,
                  content: finalContent,
                }
              : currentMessage,
          ),
        );
      } else {
        setMessages((currentMessages) => [
          ...currentMessages,
          createMessage("assistant", errorMessage),
        ]);
      }
    } finally {
      streamFinished = true;
      setIsThinking(false);
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendQuestion(question);
  }

  function handleTextareaKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendQuestion(question);
    }
  }

  function handleReactExperience() {
    void sendQuestion(
      "Tell me about Khurshed's React, Next.js, and frontend architecture experience.",
    );
  }

  function handleMatchMyJob() {
    setIsOpen(false);
    router.push("/job-match");
  }

  function handleResetChat() {
    setMessages([INITIAL_MESSAGE]);
    setQuestion("");
  }

  if (pathname === "/") {
    return null;
  }

  if (pathname.startsWith('/jobs') || pathname.startsWith('/uae-jobs')) {
    return null;
  }

  return (
    <>
    <div className="ai-recruiter-widget"> 
      {!isOpen && (
       <button
  type="button"
  onClick={() => setIsOpen(true)}
  aria-label="Open AI Recruiter"
  className="
    group fixed bottom-6 right-6 z-[9999]
    flex items-center gap-3
    rounded-full border border-border
    bg-panel-strong/95 px-4 py-3
    text-zinc-100 shadow-[0_12px_36px_rgba(15,23,42,0.22)]
    backdrop-blur-xl
    transition-all duration-300
    hover:-translate-y-1
    hover:border-cyan-400/60
    hover:shadow-[0_15px_50px_rgba(14,165,233,0.25)]
    focus:outline-none focus:ring-2 focus:ring-cyan-400/60
  "
>
  <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-xl shadow-lg">
    🤖

    <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
      <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-panel-strong bg-emerald-400" />
    </span>
  </span>

  <span className="hidden text-left sm:block">
    <span className="block text-sm font-semibold leading-tight">
      Ask AI Recruiter
    </span>

    <span className="mt-0.5 block text-xs text-zinc-500">
      Explore Khurshed&apos;s experience
    </span>
  </span>

  <span className="hidden text-zinc-500 transition-transform duration-300 group-hover:translate-x-1 sm:block">
    →
  </span>
</button>
      )}

      {isOpen && (
        <section
          aria-label="AI Recruiter chat"
          className="fixed bottom-3 right-3 z-[100] flex h-[min(700px,calc(100dvh-24px))] w-[420px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl border border-border bg-panel-strong shadow-[0_24px_80px_rgba(0,0,0,0.35)]"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-border bg-panel px-5 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-editor text-xl">
                🤖
              </div>

              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-zinc-100">
                  AI Recruiter
                </p>

                <p className="truncate text-xs text-zinc-400">
                  Powered by Khurshed&apos;s portfolio
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Reset conversation"
                className="rounded-lg px-3 py-2 text-xs text-zinc-400 transition hover:bg-editor hover:text-zinc-100"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Recruiter"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-zinc-400 transition hover:bg-editor hover:text-zinc-100"
              >
                ×
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            <div className="space-y-4">
              {messages.map((message) => {
                const isUser = message.role === "user";

                return (
                  <div
                    key={message.id}
                    className={`flex ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={[
                        "max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6",
                        isUser
                          ? "rounded-br-md bg-cyan-600 text-white"
                          : "rounded-bl-md border border-border bg-zinc-800 text-zinc-100",
                      ].join(" ")}
                    >
                   <div className="relative">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                    </ReactMarkdown>

                    {!isUser &&
                        isLoading &&
                        !isThinking &&
                        message.id === messages[messages.length - 1]?.id && (
                        <span
                            aria-hidden="true"
                            className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-cyan-400 align-middle"
                        />
                        )}
                    </div>
                    </div>
                  </div>
                );
              })}

            {isThinking && (
                <div className="flex justify-start">
                    <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-border bg-zinc-800 px-4 py-3">
                    <div className="flex items-center gap-3">
                        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-600/20">
                        <span className="text-sm">🤖</span>

                        <span className="absolute inset-0 animate-ping rounded-full border border-cyan-400/20" />
                        </span>

                        <div>
                        <p className="text-sm font-medium text-zinc-200">
                            Khurshed AI is thinking
                            <span className="inline-flex w-5 justify-start">
                            <span className="animate-pulse">...</span>
                            </span>
                        </p>

                        <p className="mt-0.5 text-xs text-zinc-500">
                            Reviewing portfolio and resume
                        </p>
                        </div>
                    </div>
                    </div>
                </div>
                )}

              <div ref={messagesEndRef} />
            </div>

            {messages.length === 1 && (
              <div className="mt-6">
                <div className="mb-4 border-t border-border" />

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleMatchMyJob}
                    className="w-full rounded-xl border border-border bg-editor px-4 py-3 text-left text-sm text-zinc-200 transition hover:border-cyan-500/40 hover:bg-panel hover:text-zinc-100"
                  >
                    Match my job
                  </button>

                  <button
                    type="button"
                    onClick={handleReactExperience}
                    disabled={isLoading}
                    className="w-full rounded-xl border border-border bg-editor px-4 py-3 text-left text-sm text-zinc-200 transition hover:border-cyan-500/40 hover:bg-panel hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    React experience
                  </button>

                  <a
                    href="/Resume.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full rounded-xl border border-border bg-editor px-4 py-3 text-left text-sm text-zinc-200 transition hover:border-cyan-500/40 hover:bg-panel hover:text-zinc-100"
                  >
                    Download resume
                  </a>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-border bg-panel p-3"
          >
            <div className="flex items-end gap-2 rounded-2xl border border-border bg-editor p-2 transition focus-within:border-cyan-500/50">
              <textarea
                ref={textareaRef}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                rows={1}
                placeholder="Type your question..."
                disabled={isLoading}
                aria-label="Ask the AI recruiter a question"
                className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-5 text-zinc-100 outline-none placeholder:text-zinc-500 disabled:cursor-not-allowed"
              />

              <button
                type="submit"
                disabled={!question.trim() || isLoading}
                aria-label="Send question"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↑
              </button>
            </div>

            <p className="mt-2 px-2 text-center text-[11px] text-zinc-600">
              Press Enter to send · Shift + Enter for a new line
            </p>
          </form>
        </section>
      )}
      </div>
    </>
  );
}
