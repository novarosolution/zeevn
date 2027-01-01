#!/bin/zsh
# Local development API. Use the configured database, starting MongoDB only if needed.
emulate -L zsh
umask 077
stop_server_startup() {
  print -u2 -r -- "$1"
  if [[ -t 0 ]]; then read -r "?Press Return to close. "; fi
  exit 1
}
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.volta/bin"
if ! command -v node >/dev/null && [[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]]; then
  source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use
  nvm use --silent default >/dev/null
fi
cd -q -- "${0:A:h}/backend" || stop_server_startup "Open this launcher from the Zeevan project."
node -e 'process.exit(require("./package.json").name === "zeevan-ecommerce-backend" ? 0 : 1)' ||
  stop_server_startup "Check Node.js and the Zeevan backend folder."
mkdir -p .zeevan-local || stop_server_startup "Cannot create the local server folder."
if zmodload zsh/system 2>/dev/null; then
  : >> .zeevan-local/start.lock
  zsystem flock -t 0 -f server_lock .zeevan-local/start.lock ||
    stop_server_startup "Zeevan API is already starting or running."
fi
if ! node -e 'for (const name of Object.keys(require("./package.json").dependencies)) require(name)' 2>/dev/null; then
  print "Installing Zeevan API packages…"
  npm ci --prefer-offline --no-audit --no-fund || stop_server_startup "npm could not install the server packages."
fi

# Only start services on loopback. Never change the database URL to a remote fallback.
ports=$(node - <<'NODE'
require("dotenv").config({quiet: true});
const uri = new URL(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/Zeevan");
const apiPort = Number(process.env.PORT || 5001);
if (uri.protocol !== "mongodb:" || !["localhost", "127.0.0.1"].includes(uri.hostname) ||
    !Number.isInteger(apiPort) || apiPort < 1 || apiPort > 65535) process.exit(1);
console.log(apiPort, uri.port || "27017");
NODE
) || stop_server_startup "Check the local MongoDB URL and API port in backend/.env."
api_port=${ports%% *}
db_port=${ports##* }
if /usr/bin/nc -z -w 1 127.0.0.1 "$api_port" 2>/dev/null; then
  stop_server_startup "Port $api_port is in use. No other server was stopped."
fi
if ! /usr/bin/nc -z -w 1 127.0.0.1 "$db_port" 2>/dev/null; then
  mongo_bin=$(command -v mongod)
  [[ -n "$mongo_bin" ]] || mongo_bin="$HOME/.cache/mongodb-binaries/mongod-$(uname -m)-darwin-8.2.6"
  [[ -x "$mongo_bin" ]] || stop_server_startup "Start local MongoDB, then reopen this launcher."
  mkdir -p .zeevan-local/db || stop_server_startup "Cannot open the local database folder."
  print "Starting local MongoDB on port $db_port…"
  "$mongo_bin" --bind_ip 127.0.0.1 --port "$db_port" --dbpath "$PWD/.zeevan-local/db" \
    --wiredTigerCacheSizeGB 0.25 --logpath "$PWD/.zeevan-local/mongod.log" --logappend &
  mongo_pid=$!
  trap 'kill -TERM "$mongo_pid" 2>/dev/null; wait "$mongo_pid" 2>/dev/null' EXIT
  for attempt in {1..60}; do
    /usr/bin/nc -z -w 1 127.0.0.1 "$db_port" 2>/dev/null && break
    kill -0 "$mongo_pid" 2>/dev/null || stop_server_startup "MongoDB startup failed. See backend/.zeevan-local/mongod.log."
    sleep 0.25
  done
fi
print "Zeevan API    http://127.0.0.1:$api_port/health"
print "Keep this window open. Press Control+C to stop the local server."
ZEEVAN_LOCAL_ONLY=1 NODE_ENV=development node server.js ||
  stop_server_startup "Zeevan API stopped. Check the message above."
