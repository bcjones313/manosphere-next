import { Ratelimit } from "@upstash/ratelimit";

import { redis } from "@/lib/redis";

export const rateLimits = {
  newsletter: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      5,
      "10 m"
    ),
    prefix:
      "manosphere:ratelimit:newsletter",
  }),

  comments: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      10,
      "10 m"
    ),
    prefix:
      "manosphere:ratelimit:comments",
  }),

  reactions: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      30,
      "10 m"
    ),
    prefix:
      "manosphere:ratelimit:reactions",
  }),

  community: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      20,
      "10 m"
    ),
    prefix:
      "manosphere:ratelimit:community",
  }),

  uploads: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      5,
      "1 h"
    ),
    prefix:
      "manosphere:ratelimit:uploads",
  }),
};