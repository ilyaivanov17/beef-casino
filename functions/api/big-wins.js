const GAMES = Object.freeze({
  "stake-crash": { name: "Crash", provider: "Stake" },
  "stake-slide": { name: "Slide", provider: "Stake" },
  "crash": { name: "Crash", provider: "Roobet" },
  "slide": { name: "Slide", provider: "Roobet" },
  "duel-crash": { name: "Crash", provider: "Duel" },
  "shuffle-crash": { name: "Crash", provider: "Shuffle" },
  "shuffle-slide": { name: "Slide", provider: "Shuffle" },
  "crazytime": { name: "Crazy Time", provider: "Evolution" },
  "crazytimea": { name: "Crazy Time A", provider: "Evolution" },
  "monopolylive": { name: "Monopoly Live", provider: "Evolution" },
  "monopolybigballer": { name: "MONOPOLY Big Baller", provider: "Evolution" },
  "dreamcatcher": { name: "Dream Catcher", provider: "Evolution" },
  "lightningstorm": { name: "Lightning Storm", provider: "Evolution" },
  "icefishing": { name: "Ice Fishing", provider: "Evolution" },
  "lightningdice": { name: "Lightning Dice", provider: "Evolution" },
  "lightningroulette": { name: "Lightning Roulette", provider: "Evolution" },
  "reddoorroulette": { name: "Red Door Roulette", provider: "Evolution" },
  "lightningbaccarat": { name: "Lightning Baccarat", provider: "Evolution" },
  "supercolorgame": { name: "Super Color Game", provider: "Evolution" },
  "monopolyroulette": { name: "Monopoly Roulette", provider: "Evolution" },
  "gatesofolympusroulette": { name: "Gates of Olympus Roulette", provider: "Evolution" },
  "goldvaultroulette": { name: "Gold Vault Roulette", provider: "Evolution" },
  "immersiveroulette": { name: "Immersive Roulette", provider: "Evolution" },
  "discoballs": { name: "Disco Balls", provider: "Evolution" }
});

const SOURCE_URL = "https://trackersino.com/data";
const CACHE_CONTROL = "public, max-age=0, s-maxage=45, stale-while-revalidate=45";

function json(data, status, cacheControl) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl || "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function firstDefined() {
  for (var i = 0; i < arguments.length; i += 1) {
    if (arguments[i] !== undefined && arguments[i] !== null && arguments[i] !== "") {
      return arguments[i];
    }
  }
  return null;
}

function normalizeRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.records)) return payload.records;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && Array.isArray(payload.wins)) return payload.wins;
  if (payload && Array.isArray(payload.items)) return payload.items;
  return [];
}

export async function onRequestGet(context) {
  var url = new URL(context.request.url);
  var slug = url.searchParams.get("game") || "stake-crash";
  var game = GAMES[slug];

  if (!game) {
    return json({
      status: "invalid_game",
      message: "Choose a game from the supported feed list.",
      records: []
    }, 400);
  }

  var apiKey = context.env.TRACKERSINO_API_KEY;
  if (!apiKey) {
    return json({
      status: "not_configured",
      source: "TrackerSino",
      source_url: SOURCE_URL,
      game: { id: slug, name: game.name, provider: game.provider },
      window: "24h",
      records: [],
      updated_at: null
    }, 503);
  }

  var endpoint = "https://api.trackersino.com/v1-beta/games/" +
    encodeURIComponent(slug) +
    "/stats/biggest-wins?window=24h&limit=10";

  try {
    var upstream = await fetch(endpoint, {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Accept": "application/json"
      }
    });

    if (!upstream.ok) {
      var statusCode = upstream.status === 401 || upstream.status === 403
        ? "upstream_access"
        : upstream.status === 429
          ? "rate_limited"
          : upstream.status >= 500
            ? "upstream_unavailable"
            : "upstream_error";

      return json({
        status: statusCode,
        source: "TrackerSino",
        source_url: SOURCE_URL,
        game: { id: slug, name: game.name, provider: game.provider },
        window: "24h",
        records: [],
        updated_at: null
      }, 502);
    }

    var payload = await upstream.json();
    var rows = normalizeRows(payload);
    var records = rows.slice(0, 10).map(function (row) {
      var raw = row && row.raw ? row.raw : {};
      return {
        round_id: firstDefined(row.round_id, row.roundId, row.id),
        multiplier: firstDefined(row.multiplier, row.multiplier_text, row.multiplierText),
        finalized_at: firstDefined(row.finalized_at, row.finalizedAt, row.timestamp),
        segment: firstDefined(row.segment, raw.segment),
        total_amount: firstDefined(row.total_amount, row.totalAmount, row.payout_amount, row.payoutAmount),
        total_winners: firstDefined(row.total_winners, row.totalWinners)
      };
    }).filter(function (record) {
      return record.multiplier !== null || record.total_amount !== null;
    });

    return json({
      status: "ok",
      source: "TrackerSino",
      source_url: SOURCE_URL,
      game: { id: slug, name: game.name, provider: game.provider },
      window: "24h",
      records: records,
      updated_at: new Date().toISOString()
    }, 200, CACHE_CONTROL);
  } catch (error) {
    return json({
      status: "upstream_unavailable",
      source: "TrackerSino",
      source_url: SOURCE_URL,
      game: { id: slug, name: game.name, provider: game.provider },
      window: "24h",
      records: [],
      updated_at: null
    }, 502);
  }
}
