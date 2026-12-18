// The suite drives core modules directly, below the edges that install a platform in production: it installs Node's.

import { install } from "../src/platform/platform.js";
import { nodePlatform } from "../src/platform/node.js";

install(nodePlatform);
