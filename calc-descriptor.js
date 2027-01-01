'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "th-bts-mrt-pass",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "TH",
    "jurisdiction": "TH-10",
    "taxYear": 2026,
    "effectiveFrom": "2026-04-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "BTS Skytrain (BTSC) / Bangkok Metropolitan Administration (BMA) & MRTA (BEM)",
    "officialUrl": "https://www.bts.co.th/eng/xtremesavings/index.html",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Bangkok",
    "sources": [
      "BTS Skytrain Xtreme Savings 30-day Long-Journey trip packages (promo period 2026-04-01 to 2027-03-31) for BTS Green Line Core 26 stations (Mo Chit N8–On Nut E9 & National Stadium W1–Wongwian Yai S8): Adult 15 trips = 570 THB (38/trip), 25 trips = 900 THB (36/trip), 35 trips = 1,190 THB (34/trip); Student 15 trips = 465 THB (31/trip), 25 trips = 725 THB (29/trip), 35 trips = 945 THB (27/trip). BTS also sells Short-Journey (<=4 stations) packages at 405 / 650 / 875 THB (https://www.bts.co.th/eng/xtremesavings/index.html).",
      "BTS Green Line Core single-journey fares: 17 / 25 / 28 / 32 / 35 / 40 / 43 / 47 THB (1 to 8+ stations, core cap 47 THB). Effective 2025-11-01, BMA replaced the old 15 THB flat extension rate with distance-based extension fares (17–45 THB; under Xtreme Savings package terms, the combined Core+Extension cap is 65 THB Adult / 49 THB Student and the extension surcharge is 17–25 THB Adult / 12–17 THB Student — these package limits do not apply universally to all ordinary Student Rabbit stored-value journeys) (https://www.bts.co.th/files/uploads/tickets/pdf/fare_matrix_Eff.1Nov25_SJC.pdf#page=1).",
      "MRT & Red Line 2025–2027 policy status (mrta.co.th, metro.bemplc.co.th & thaigov.go.th/th/news/171786): The original 20 THB flat-fare pilot on MRT Purple Line & SRT Red Line transitioned from 2025-12-01 to a 40 THB/day Adult (30 THB/day Student) EMV contactless daily cap (extended through 2027-12-31). MRT Blue Line fares were revised to 17–44 THB effective 2026-07-03. Starting 2027-01-01, the Thai Cabinet approved a multi-line 17–45 THB per-trip cap for registered Thai nationals via Paotang (excludes foreign nationals); per thaigov.go.th/th/news/171786, the 40 THB Red/Purple daily cap and the 17–45 THB cross-line cap are mutually exclusive (choose one)."
    ],
    "exclusions": [
      "Compares BTS Green Line Core 26-station Pay-As-You-Go vs. Xtreme Savings Long-Journey 15/25/35-trip 30-day packages (effective 2026-04-01). Excludes BTS Short-Journey (<=4 stations) packages (405 / 650 / 875 THB), separate BMA Green Line extension surcharges (17–45 THB distance-based since 2025-11-01; up to 25 THB Adult / 17 THB Student with Xtreme Savings), BTS 10-trip/60-day package, Gold Line (16 THB), MRT Blue Line (17–44 THB from 2026-07-03), MRT Purple/SRT Red 40 THB/day EMV pass, Airport Rail Link, Yellow/Pink Monorails, and Rabbit Card issuance fee."
    ],
    "assumptions": [
      "All amounts are computed in exact whole Thai Baht (THB, BigInt, HALF_UP/CEIL). Each commute day counts as 2 single trips (round-trip). 30-day commute trips use single-step rounding: round_half_up(weeklyTrips × 30 / 7) + extraTripsPer30d. Trips exceeding a 15-, 25-, or 35-trip package allowance within the same 30-day cycle are priced at the selected pay-as-you-go single-journey fare (disclosed separately). Break-even returns -1 when ceil(packagePrice / singleFare) exceeds the package trip allowance (unreachable). Annual estimate multiplies the 30-day winning cost by 12 cycles (360 days)."
    ]
  },
  "ruleSets": [
    {
      "id": "th-bts-2026",
      "from": "2026-04-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "bts2026"
    }
  ],
  "format": {
    "currency": "THB",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "fareTier",
      "type": "enum",
      "options": [
        "adult",
        "student"
      ],
      "default": "adult",
      "privacy": "public",
      "required": true
    },
    {
      "id": "singleFareThb",
      "type": "integer",
      "min": "17",
      "max": "47",
      "default": "47",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "4",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraTripsPer30d",
      "type": "integer",
      "min": "0",
      "max": "40",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "payg-short-hop",
      "kind": "synthetic",
      "values": {
        "fareTier": "adult",
        "singleFareThb": "28",
        "weekdayDays": "3",
        "weekendDays": "0",
        "extraTripsPer30d": "0"
      }
    },
    {
      "id": "pkg15-parttime",
      "kind": "synthetic",
      "values": {
        "fareTier": "adult",
        "singleFareThb": "47",
        "weekdayDays": "2",
        "weekendDays": "0",
        "extraTripsPer30d": "0"
      }
    },
    {
      "id": "pkg25-hybrid",
      "kind": "synthetic",
      "values": {
        "fareTier": "adult",
        "singleFareThb": "47",
        "weekdayDays": "3",
        "weekendDays": "0",
        "extraTripsPer30d": "0"
      }
    },
    {
      "id": "pkg35-fulltime",
      "kind": "synthetic",
      "values": {
        "fareTier": "adult",
        "singleFareThb": "47",
        "weekdayDays": "4",
        "weekendDays": "0",
        "extraTripsPer30d": "2"
      }
    }
  ],
  "params": {
    "bts2026": {
      "minSingleFareThb": "17",
      "maxSingleFareThb": "47",
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "maxExtraTrips": "40",
      "tariffs": {
        "adult": {
          "pkg15FareThb": "570",
          "pkg25FareThb": "900",
          "pkg35FareThb": "1190"
        },
        "student": {
          "pkg15FareThb": "465",
          "pkg25FareThb": "725",
          "pkg35FareThb": "945"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedSingleFare",
      "op": "round.clamp",
      "args": [
        "$in.singleFareThb"
      ],
      "hardMin": "$p.minSingleFareThb",
      "hardMax": "$p.maxSingleFareThb",
      "errorField": "singleFareThb"
    },
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedExtraTrips",
      "op": "round.clamp",
      "args": [
        "$in.extraTripsPer30d"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraTrips",
      "errorField": "extraTripsPer30d"
    },
    {
      "id": "pkg15FareThb",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "pkg15FareThb"
    },
    {
      "id": "pkg25FareThb",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "pkg25FareThb"
    },
    {
      "id": "pkg35FareThb",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "pkg35FareThb"
    },
    {
      "id": "weeklyCommuteDays",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "weeklyCommuteTrips",
      "op": "math.mul",
      "args": [
        "$n.weeklyCommuteDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "commuteTripsPer30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyCommuteTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTripsPer30d",
      "op": "math.add",
      "args": [
        "$n.commuteTripsPer30d",
        "$n.checkedExtraTrips"
      ]
    },
    {
      "id": "paygTotalThb",
      "op": "math.mul",
      "args": [
        "$n.totalTripsPer30d",
        "$n.checkedSingleFare"
      ]
    },
    {
      "id": "rawExcess15",
      "op": "math.sub",
      "args": [
        "$n.totalTripsPer30d",
        {
          "int": "15"
        }
      ]
    },
    {
      "id": "excess15Trips",
      "op": "math.max",
      "args": [
        "$n.rawExcess15",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "excess15CostThb",
      "op": "math.mul",
      "args": [
        "$n.excess15Trips",
        "$n.checkedSingleFare"
      ]
    },
    {
      "id": "pkg15TotalThb",
      "op": "math.add",
      "args": [
        "$n.pkg15FareThb",
        "$n.excess15CostThb"
      ]
    },
    {
      "id": "rawExcess25",
      "op": "math.sub",
      "args": [
        "$n.totalTripsPer30d",
        {
          "int": "25"
        }
      ]
    },
    {
      "id": "excess25Trips",
      "op": "math.max",
      "args": [
        "$n.rawExcess25",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "excess25CostThb",
      "op": "math.mul",
      "args": [
        "$n.excess25Trips",
        "$n.checkedSingleFare"
      ]
    },
    {
      "id": "pkg25TotalThb",
      "op": "math.add",
      "args": [
        "$n.pkg25FareThb",
        "$n.excess25CostThb"
      ]
    },
    {
      "id": "rawExcess35",
      "op": "math.sub",
      "args": [
        "$n.totalTripsPer30d",
        {
          "int": "35"
        }
      ]
    },
    {
      "id": "excess35Trips",
      "op": "math.max",
      "args": [
        "$n.rawExcess35",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "excess35CostThb",
      "op": "math.mul",
      "args": [
        "$n.excess35Trips",
        "$n.checkedSingleFare"
      ]
    },
    {
      "id": "pkg35TotalThb",
      "op": "math.add",
      "args": [
        "$n.pkg35FareThb",
        "$n.excess35CostThb"
      ]
    },
    {
      "id": "minPayg15",
      "op": "math.min",
      "args": [
        "$n.paygTotalThb",
        "$n.pkg15TotalThb"
      ]
    },
    {
      "id": "min2535",
      "op": "math.min",
      "args": [
        "$n.pkg25TotalThb",
        "$n.pkg35TotalThb"
      ]
    },
    {
      "id": "bestCostThb",
      "op": "math.min",
      "args": [
        "$n.minPayg15",
        "$n.min2535"
      ]
    },
    {
      "id": "paygIsBest",
      "op": "logic.eq",
      "args": [
        "$n.paygTotalThb",
        "$n.bestCostThb"
      ]
    },
    {
      "id": "pkg15IsBest",
      "op": "logic.eq",
      "args": [
        "$n.pkg15TotalThb",
        "$n.bestCostThb"
      ]
    },
    {
      "id": "pkg25IsBest",
      "op": "logic.eq",
      "args": [
        "$n.pkg25TotalThb",
        "$n.bestCostThb"
      ]
    },
    {
      "id": "code25Or35",
      "op": "logic.if",
      "args": [
        "$n.pkg25IsBest",
        {
          "int": "2"
        },
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "code15OrHigher",
      "op": "logic.if",
      "args": [
        "$n.pkg15IsBest",
        {
          "int": "1"
        },
        "$n.code25Or35"
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.paygIsBest",
        {
          "int": "0"
        },
        "$n.code15OrHigher"
      ]
    },
    {
      "id": "minWithoutPayg",
      "op": "math.min",
      "args": [
        "$n.pkg15TotalThb",
        "$n.min2535"
      ]
    },
    {
      "id": "minWithoutPkg15",
      "op": "math.min",
      "args": [
        "$n.paygTotalThb",
        "$n.min2535"
      ]
    },
    {
      "id": "minWithoutPkg25",
      "op": "math.min",
      "args": [
        "$n.minPayg15",
        "$n.pkg35TotalThb"
      ]
    },
    {
      "id": "minWithoutPkg35",
      "op": "math.min",
      "args": [
        "$n.minPayg15",
        "$n.pkg25TotalThb"
      ]
    },
    {
      "id": "second25Or35",
      "op": "logic.if",
      "args": [
        "$n.pkg25IsBest",
        "$n.minWithoutPkg25",
        "$n.minWithoutPkg35"
      ]
    },
    {
      "id": "second15OrHigher",
      "op": "logic.if",
      "args": [
        "$n.pkg15IsBest",
        "$n.minWithoutPkg15",
        "$n.second25Or35"
      ]
    },
    {
      "id": "secondBestCostThb",
      "op": "logic.if",
      "args": [
        "$n.paygIsBest",
        "$n.minWithoutPayg",
        "$n.second15OrHigher"
      ]
    },
    {
      "id": "savingsVsNextBestThb",
      "op": "math.sub",
      "args": [
        "$n.secondBestCostThb",
        "$n.bestCostThb"
      ]
    },
    {
      "id": "savingsVsPaygThb",
      "op": "math.sub",
      "args": [
        "$n.paygTotalThb",
        "$n.bestCostThb"
      ]
    },
    {
      "id": "safeTripDivisor",
      "op": "math.max",
      "args": [
        "$n.totalTripsPer30d",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawPerTripThb",
      "op": "math.mulDivRound",
      "args": [
        "$n.bestCostThb",
        {
          "int": "1"
        },
        "$n.safeTripDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasTrips",
      "op": "logic.gt",
      "args": [
        "$n.totalTripsPer30d",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effectiveCostPerTripThb",
      "op": "logic.if",
      "args": [
        "$n.hasTrips",
        "$n.rawPerTripThb",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualEstimateThb",
      "op": "math.mul",
      "args": [
        "$n.bestCostThb",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "rawBreakEven15Trips",
      "op": "math.mulDivRound",
      "args": [
        "$n.pkg15FareThb",
        {
          "int": "1"
        },
        "$n.checkedSingleFare"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEven15Reachable",
      "op": "logic.lte",
      "args": [
        "$n.rawBreakEven15Trips",
        {
          "int": "15"
        }
      ]
    },
    {
      "id": "breakEven15Trips",
      "op": "logic.if",
      "args": [
        "$n.breakEven15Reachable",
        "$n.rawBreakEven15Trips",
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "rawBreakEven35Trips",
      "op": "math.mulDivRound",
      "args": [
        "$n.pkg35FareThb",
        {
          "int": "1"
        },
        "$n.checkedSingleFare"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEven35Reachable",
      "op": "logic.lte",
      "args": [
        "$n.rawBreakEven35Trips",
        {
          "int": "35"
        }
      ]
    },
    {
      "id": "breakEven35Trips",
      "op": "logic.if",
      "args": [
        "$n.breakEven35Reachable",
        "$n.rawBreakEven35Trips",
        {
          "int": "-1"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "pkg15FareThb",
      "ref": "$n.pkg15FareThb",
      "type": "money"
    },
    {
      "id": "pkg25FareThb",
      "ref": "$n.pkg25FareThb",
      "type": "money"
    },
    {
      "id": "pkg35FareThb",
      "ref": "$n.pkg35FareThb",
      "type": "money"
    },
    {
      "id": "weeklyCommuteDays",
      "ref": "$n.weeklyCommuteDays",
      "type": "integer"
    },
    {
      "id": "commuteTripsPer30d",
      "ref": "$n.commuteTripsPer30d",
      "type": "integer"
    },
    {
      "id": "totalTripsPer30d",
      "ref": "$n.totalTripsPer30d",
      "type": "integer"
    },
    {
      "id": "excess15Trips",
      "ref": "$n.excess15Trips",
      "type": "integer"
    },
    {
      "id": "excess25Trips",
      "ref": "$n.excess25Trips",
      "type": "integer"
    },
    {
      "id": "excess35Trips",
      "ref": "$n.excess35Trips",
      "type": "integer"
    },
    {
      "id": "paygTotalThb",
      "ref": "$n.paygTotalThb",
      "type": "money"
    },
    {
      "id": "pkg15TotalThb",
      "ref": "$n.pkg15TotalThb",
      "type": "money"
    },
    {
      "id": "pkg25TotalThb",
      "ref": "$n.pkg25TotalThb",
      "type": "money"
    },
    {
      "id": "pkg35TotalThb",
      "ref": "$n.pkg35TotalThb",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "bestCostThb",
      "ref": "$n.bestCostThb",
      "type": "money"
    },
    {
      "id": "secondBestCostThb",
      "ref": "$n.secondBestCostThb",
      "type": "money"
    },
    {
      "id": "savingsVsNextBestThb",
      "ref": "$n.savingsVsNextBestThb",
      "type": "money"
    },
    {
      "id": "savingsVsPaygThb",
      "ref": "$n.savingsVsPaygThb",
      "type": "money"
    },
    {
      "id": "effectiveCostPerTripThb",
      "ref": "$n.effectiveCostPerTripThb",
      "type": "money"
    },
    {
      "id": "annualEstimateThb",
      "ref": "$n.annualEstimateThb",
      "type": "money"
    },
    {
      "id": "breakEven15Trips",
      "ref": "$n.breakEven15Trips",
      "type": "integer"
    },
    {
      "id": "breakEven35Trips",
      "ref": "$n.breakEven35Trips",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "bestCostThb",
          "savingsVsNextBestThb",
          "effectiveCostPerTripThb",
          "breakEven15Trips"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "TH-BTS-01-DEFAULT-FULLTIME-4WD-35TRIP-WINS",
      "TH-BTS-02-SHORTHOP-28THB-PAYG-WINS",
      "TH-BTS-03-PARTTIME-2WD-15TRIP-WINS",
      "TH-BTS-04-HYBRID-3WD-25TRIP-WINS",
      "TH-BTS-05-STUDENT-FULLTIME-5WD-35TRIP-WINS",
      "TH-BTS-06-STUDENT-28THB-35TRIP-BEATS-PAYG",
      "TH-BTS-07-ADULT-12TRIPS-47THB-PAYG-BELOW-CLIFF",
      "TH-BTS-08-ADULT-13TRIPS-47THB-15TRIP-AT-CLIFF",
      "TH-BTS-09-ADULT-22TRIPS-47THB-15TRIP-BEFORE-25CLIFF",
      "TH-BTS-10-ADULT-23TRIPS-47THB-25TRIP-AT-CLIFF",
      "TH-BTS-11-ADULT-31TRIPS-47THB-25TRIP-BEFORE-35CLIFF",
      "TH-BTS-12-ADULT-32TRIPS-47THB-35TRIP-AT-CLIFF",
      "TH-BTS-13-EXACT-TIE-ADULT-15TRIPS-38THB",
      "TH-BTS-14-EXACT-TIE-STUDENT-15TRIPS-31THB",
      "TH-BTS-15-EXACT-TIE-PKG-VS-PKG-STUDENT-30TRIPS-44THB",
      "TH-BTS-16-ZERO-TRIPS-BOUNDARY",
      "TH-BTS-17-MAX-BOUNDARY-7DAYS-40EXTRA",
      "TH-BTS-18-LAWSPEC-CASE1-ADULT-10TRIPS-17THB",
      "TH-BTS-19-LAWSPEC-CASE2-ADULT-14TRIPS-47THB",
      "TH-BTS-20-LAWSPEC-CASE3-ADULT-24TRIPS-43THB",
      "TH-BTS-21-LAWSPEC-CASE4-ADULT-34TRIPS-40THB",
      "TH-BTS-22-LAWSPEC-CASE5-STUDENT-40TRIPS-47THB"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
