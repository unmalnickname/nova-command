/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agents from "../agents.js";
import type * as bookmarks from "../bookmarks.js";
import type * as categories from "../categories.js";
import type * as channels from "../channels.js";
import type * as crons from "../crons.js";
import type * as debug from "../debug.js";
import type * as dm from "../dm.js";
import type * as documents from "../documents.js";
import type * as emoji from "../emoji.js";
import type * as http from "../http.js";
import type * as init from "../init.js";
import type * as messages from "../messages.js";
import type * as moderation from "../moderation.js";
import type * as openclaw from "../openclaw.js";
import type * as polls from "../polls.js";
import type * as presence from "../presence.js";
import type * as roles from "../roles.js";
import type * as seed from "../seed.js";
import type * as servers from "../servers.js";
import type * as settings from "../settings.js";
import type * as standups from "../standups.js";
import type * as tasks from "../tasks.js";
import type * as worker from "../worker.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  agents: typeof agents;
  bookmarks: typeof bookmarks;
  categories: typeof categories;
  channels: typeof channels;
  crons: typeof crons;
  debug: typeof debug;
  dm: typeof dm;
  documents: typeof documents;
  emoji: typeof emoji;
  http: typeof http;
  init: typeof init;
  messages: typeof messages;
  moderation: typeof moderation;
  openclaw: typeof openclaw;
  polls: typeof polls;
  presence: typeof presence;
  roles: typeof roles;
  seed: typeof seed;
  servers: typeof servers;
  settings: typeof settings;
  standups: typeof standups;
  tasks: typeof tasks;
  worker: typeof worker;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
