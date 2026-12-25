// Official A / B / C division of Cimetière d'Aïn El Beïda (Oran, OSM way/71149848)
// transcribed directly from the cemetery's physical entrance signboard:
// - Partie A (Ouest)  : 51 carrés (A01–A10, A12–A52 ; A11 non matérialisé sur le panneau)
// - Partie B (Centre) : 35 carrés (B02–B36 ; l'emplacement nord-est correspond au Parking 01)
// - Partie C (Est)    : 40 carrés (C01–C40)
// + 4 zones de stationnement officielles (Parking 01, Parking 2, Parking 3, Parking 4).
export const CEMETERY_CENTER: [number, number] = [35.6608, -0.6612];
export const CEMETERY_DEFAULT_ZOOM = 17;

export const CEMETERY_PERIMETER: [number, number][] = [[35.659366,-0.64981],[35.659418,-0.649724],[35.660011,-0.650497],[35.660796,-0.651741],[35.662591,-0.648201],[35.662696,-0.648297],[35.663196,-0.653402],[35.663399,-0.656384],[35.66379,-0.657368],[35.663093,-0.657437],[35.663248,-0.659312],[35.663396,-0.660458],[35.663434,-0.661057],[35.663402,-0.66262],[35.663603,-0.663286],[35.663742,-0.663865],[35.663149,-0.664594],[35.663167,-0.665367],[35.663236,-0.665464],[35.662365,-0.665989],[35.662095,-0.666107],[35.662121,-0.666461],[35.659122,-0.667899],[35.657178,-0.668897],[35.656341,-0.66953],[35.656193,-0.669669],[35.656219,-0.669219],[35.656254,-0.668714],[35.656237,-0.668468],[35.656324,-0.668135],[35.656568,-0.667674],[35.656594,-0.667019],[35.656951,-0.666225],[35.657239,-0.665753],[35.657178,-0.665249],[35.657239,-0.664916],[35.657074,-0.66438],[35.658372,-0.65791],[35.658782,-0.655175],[35.659096,-0.654145],[35.659148,-0.65319],[35.659305,-0.652696],[35.65975,-0.652407],[35.659723,-0.651709],[35.659828,-0.651119],[35.659671,-0.650454],[35.659445,-0.650035],[35.659366,-0.64981]];

export type CemeterySector =
  | "Partie A"
  | "Partie B"
  | "Partie C"
  | "Zone Ouest"
  | "Zone Centre"
  | "Zone Est";

export interface CemeteryZone {
  id: string;
  code: string;
  name: string;
  sector: CemeterySector;
  subtitle: string;
  color: string;
  fillColor: string;
  center: [number, number];
  coordinates: [number, number][];
}

export interface CemeteryParkingZone {
  id: string;
  nameFr: string;
  nameAr: string;
  center: [number, number];
  coordinates: [number, number][];
}

export interface CemeteryPartLabel {
  code: 'A' | 'B' | 'C';
  labelFr: string;
  labelAr: string;
  color: string;
  center: [number, number];
}

export const CEMETERY_PART_LABELS: CemeteryPartLabel[] = [
  {
    "code": "A",
    "labelFr": "Partie A",
    "labelAr": "الجزء A",
    "color": "#14532D",
    "center": [
      35.66305,
      -0.6634
    ]
  },
  {
    "code": "B",
    "labelFr": "Partie B",
    "labelAr": "الجزء B",
    "color": "#1E3A8A",
    "center": [
      35.66262,
      -0.6596
    ]
  },
  {
    "code": "C",
    "labelFr": "Partie C",
    "labelAr": "الجزء C",
    "color": "#9A3412",
    "center": [
      35.66225,
      -0.6545
    ]
  }
];

export const CEMETERY_PARKINGS: CemeteryParkingZone[] = [
  {
    "id": "parking-01",
    "nameFr": "Parking 01 (Partie B)",
    "nameAr": "موقف السيارات 01 (الجزء B)",
    "coordinates": [
      [
        35.662164,
        -0.657567
      ],
      [
        35.663079,
        -0.657462
      ],
      [
        35.663184,
        -0.658136
      ],
      [
        35.66224,
        -0.658277
      ]
    ],
    "center": [
      35.662663,
      -0.657863
    ]
  },
  {
    "id": "parking-02",
    "nameFr": "Parking 2 (Entrée El Chouhada / Partie A)",
    "nameAr": "موقف السيارات 2 (مدخل الشهداء / الجزء A)",
    "coordinates": [
      [
        35.663093,
        -0.665687
      ],
      [
        35.663049,
        -0.665271
      ],
      [
        35.663447,
        -0.665095
      ],
      [
        35.663484,
        -0.665445
      ]
    ],
    "center": [
      35.663269,
      -0.66538
    ]
  },
  {
    "id": "parking-03",
    "nameFr": "Parking 3 (Route Nationale / Partie A)",
    "nameAr": "موقف السيارات 3 (الطريق الوطني / الجزء A)",
    "coordinates": [
      [
        35.658474,
        -0.667908
      ],
      [
        35.658442,
        -0.667601
      ],
      [
        35.659318,
        -0.667325
      ],
      [
        35.659346,
        -0.667588
      ]
    ],
    "center": [
      35.658895,
      -0.667605
    ]
  },
  {
    "id": "parking-04",
    "nameFr": "Parking 4 (Sud / Partie B)",
    "nameAr": "موقف السيارات 4 (الجنوب / الجزء B)",
    "coordinates": [
      [
        35.657671,
        -0.662596
      ],
      [
        35.657762,
        -0.661243
      ],
      [
        35.658063,
        -0.662532
      ]
    ],
    "center": [
      35.657829,
      -0.662124
    ]
  }
];

export const CEMETERY_ZONES: CemeteryZone[] = [
  {
    "id": "carre-a07",
    "code": "A07",
    "name": "Carré A07",
    "sector": "Partie A",
    "subtitle": "Partie A · ~4 360 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.663237,
      -0.664283
    ],
    "coordinates": [
      [
        35.662936,
        -0.664655
      ],
      [
        35.662868,
        -0.66402
      ],
      [
        35.663538,
        -0.663911
      ],
      [
        35.663606,
        -0.664546
      ]
    ]
  },
  {
    "id": "carre-a08",
    "code": "A08",
    "name": "Carré A08",
    "sector": "Partie A",
    "subtitle": "Partie A · ~4 744 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.663189,
      -0.663671
    ],
    "coordinates": [
      [
        35.662872,
        -0.664056
      ],
      [
        35.662802,
        -0.6634
      ],
      [
        35.663507,
        -0.663285
      ],
      [
        35.663577,
        -0.663942
      ]
    ]
  },
  {
    "id": "carre-a09",
    "code": "A09",
    "name": "Carré A09",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 656 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.66313,
      -0.663026
    ],
    "coordinates": [
      [
        35.66281,
        -0.663467
      ],
      [
        35.662728,
        -0.662703
      ],
      [
        35.66345,
        -0.662586
      ],
      [
        35.663532,
        -0.66335
      ]
    ]
  },
  {
    "id": "carre-a10",
    "code": "A10",
    "name": "Carré A10",
    "sector": "Partie A",
    "subtitle": "Partie A · ~7 944 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.663079,
      -0.662206
    ],
    "coordinates": [
      [
        35.662734,
        -0.662759
      ],
      [
        35.66263,
        -0.661782
      ],
      [
        35.663423,
        -0.661653
      ],
      [
        35.663528,
        -0.66263
      ]
    ]
  },
  {
    "id": "carre-a01",
    "code": "A01",
    "name": "Carré A01",
    "sector": "Partie A",
    "subtitle": "Partie A · ~3 893 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.662476,
      -0.665514
    ],
    "coordinates": [
      [
        35.662064,
        -0.665876
      ],
      [
        35.662011,
        -0.665385
      ],
      [
        35.662978,
        -0.665228
      ],
      [
        35.663009,
        -0.665522
      ]
    ]
  },
  {
    "id": "carre-a02",
    "code": "A02",
    "name": "Carré A02",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 715 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.662462,
      -0.665008
    ],
    "coordinates": [
      [
        35.662009,
        -0.665366
      ],
      [
        35.661953,
        -0.664777
      ],
      [
        35.662917,
        -0.664658
      ],
      [
        35.662978,
        -0.665228
      ]
    ]
  },
  {
    "id": "carre-a03",
    "code": "A03",
    "name": "Carré A03",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 872 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.662405,
      -0.664418
    ],
    "coordinates": [
      [
        35.662917,
        -0.664658
      ],
      [
        35.661953,
        -0.664777
      ],
      [
        35.661896,
        -0.664177
      ],
      [
        35.662854,
        -0.664059
      ]
    ]
  },
  {
    "id": "carre-a04",
    "code": "A04",
    "name": "Carré A04",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 890 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.66234,
      -0.663816
    ],
    "coordinates": [
      [
        35.661836,
        -0.663556
      ],
      [
        35.662791,
        -0.66347
      ],
      [
        35.662854,
        -0.664059
      ],
      [
        35.661896,
        -0.664177
      ]
    ]
  },
  {
    "id": "carre-a05",
    "code": "A05",
    "name": "Carré A05",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 792 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.66228,
      -0.663162
    ],
    "coordinates": [
      [
        35.661836,
        -0.663556
      ],
      [
        35.66177,
        -0.662858
      ],
      [
        35.662716,
        -0.662762
      ],
      [
        35.662791,
        -0.66347
      ]
    ]
  },
  {
    "id": "carre-a06",
    "code": "A06",
    "name": "Carré A06",
    "sector": "Partie A",
    "subtitle": "Partie A · ~9 089 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.662196,
      -0.662338
    ],
    "coordinates": [
      [
        35.66177,
        -0.662858
      ],
      [
        35.661671,
        -0.661937
      ],
      [
        35.661763,
        -0.661923
      ],
      [
        35.662613,
        -0.661796
      ],
      [
        35.662716,
        -0.662762
      ]
    ]
  },
  {
    "id": "carre-a12",
    "code": "A12",
    "name": "Carré A12",
    "sector": "Partie A",
    "subtitle": "Partie A · ~7 190 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.661556,
      -0.665799
    ],
    "coordinates": [
      [
        35.661039,
        -0.665505
      ],
      [
        35.662009,
        -0.665366
      ],
      [
        35.662077,
        -0.666086
      ],
      [
        35.661105,
        -0.666236
      ]
    ]
  },
  {
    "id": "carre-a13",
    "code": "A13",
    "name": "Carré A13",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 755 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.661499,
      -0.665144
    ],
    "coordinates": [
      [
        35.661039,
        -0.665505
      ],
      [
        35.66099,
        -0.664927
      ],
      [
        35.661953,
        -0.664777
      ],
      [
        35.662009,
        -0.665366
      ]
    ]
  },
  {
    "id": "carre-a14",
    "code": "A14",
    "name": "Carré A14",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 005 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.661439,
      -0.664548
    ],
    "coordinates": [
      [
        35.661953,
        -0.664777
      ],
      [
        35.66099,
        -0.664927
      ],
      [
        35.660929,
        -0.664308
      ],
      [
        35.661896,
        -0.664177
      ]
    ]
  },
  {
    "id": "carre-a15",
    "code": "A15",
    "name": "Carré A15",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 989 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.661387,
      -0.663939
    ],
    "coordinates": [
      [
        35.66087,
        -0.663716
      ],
      [
        35.661836,
        -0.663556
      ],
      [
        35.661896,
        -0.664177
      ],
      [
        35.660929,
        -0.664308
      ]
    ]
  },
  {
    "id": "carre-a16",
    "code": "A16",
    "name": "Carré A16",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 960 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.661316,
      -0.663286
    ],
    "coordinates": [
      [
        35.66087,
        -0.663716
      ],
      [
        35.660791,
        -0.663016
      ],
      [
        35.66177,
        -0.662858
      ],
      [
        35.661836,
        -0.663556
      ]
    ]
  },
  {
    "id": "carre-a17",
    "code": "A17",
    "name": "Carré A17",
    "sector": "Partie A",
    "subtitle": "Partie A · ~9 340 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.661232,
      -0.66247
    ],
    "coordinates": [
      [
        35.660793,
        -0.663016
      ],
      [
        35.660693,
        -0.662083
      ],
      [
        35.66167,
        -0.661925
      ],
      [
        35.66177,
        -0.662858
      ]
    ]
  },
  {
    "id": "carre-a18",
    "code": "A18",
    "name": "Carré A18",
    "sector": "Partie A",
    "subtitle": "Partie A · ~2 996 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660571,
      -0.66649
    ],
    "coordinates": [
      [
        35.660202,
        -0.666847
      ],
      [
        35.660153,
        -0.66639
      ],
      [
        35.661117,
        -0.666234
      ],
      [
        35.661133,
        -0.666384
      ]
    ]
  },
  {
    "id": "carre-a19",
    "code": "A19",
    "name": "Carré A19",
    "sector": "Partie A",
    "subtitle": "Partie A · ~7 073 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660597,
      -0.66594
    ],
    "coordinates": [
      [
        35.660089,
        -0.665647
      ],
      [
        35.661039,
        -0.665505
      ],
      [
        35.661105,
        -0.666236
      ],
      [
        35.660151,
        -0.666373
      ]
    ]
  },
  {
    "id": "carre-a20",
    "code": "A20",
    "name": "Carré A20",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 648 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660537,
      -0.665285
    ],
    "coordinates": [
      [
        35.660089,
        -0.665647
      ],
      [
        35.660034,
        -0.665063
      ],
      [
        35.66099,
        -0.664927
      ],
      [
        35.661039,
        -0.665505
      ]
    ]
  },
  {
    "id": "carre-a21",
    "code": "A21",
    "name": "Carré A21",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 956 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660485,
      -0.664689
    ],
    "coordinates": [
      [
        35.66099,
        -0.664927
      ],
      [
        35.660034,
        -0.665063
      ],
      [
        35.659979,
        -0.664458
      ],
      [
        35.660929,
        -0.664308
      ]
    ]
  },
  {
    "id": "carre-a22",
    "code": "A22",
    "name": "Carré A22",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 744 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660427,
      -0.664085
    ],
    "coordinates": [
      [
        35.659934,
        -0.663856
      ],
      [
        35.66087,
        -0.663716
      ],
      [
        35.660929,
        -0.664308
      ],
      [
        35.659979,
        -0.664458
      ]
    ]
  },
  {
    "id": "carre-a23",
    "code": "A23",
    "name": "Carré A23",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 791 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660362,
      -0.66343
    ],
    "coordinates": [
      [
        35.659934,
        -0.663856
      ],
      [
        35.659865,
        -0.663127
      ],
      [
        35.660791,
        -0.663016
      ],
      [
        35.66087,
        -0.663716
      ]
    ]
  },
  {
    "id": "carre-a24",
    "code": "A24",
    "name": "Carré A24",
    "sector": "Partie A",
    "subtitle": "Partie A · ~8 833 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.660281,
      -0.662624
    ],
    "coordinates": [
      [
        35.659869,
        -0.663166
      ],
      [
        35.659769,
        -0.662233
      ],
      [
        35.660693,
        -0.662083
      ],
      [
        35.660793,
        -0.663016
      ]
    ]
  },
  {
    "id": "carre-a25",
    "code": "A25",
    "name": "Carré A25",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 029 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.65969,
      -0.66677
    ],
    "coordinates": [
      [
        35.659303,
        -0.667294
      ],
      [
        35.65922,
        -0.666524
      ],
      [
        35.660166,
        -0.666371
      ],
      [
        35.660217,
        -0.666845
      ]
    ]
  },
  {
    "id": "carre-a26",
    "code": "A26",
    "name": "Carré A26",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 926 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.659652,
      -0.666079
    ],
    "coordinates": [
      [
        35.659149,
        -0.665788
      ],
      [
        35.660089,
        -0.665647
      ],
      [
        35.660151,
        -0.666373
      ],
      [
        35.659219,
        -0.666512
      ]
    ]
  },
  {
    "id": "carre-a27",
    "code": "A27",
    "name": "Carré A27",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 559 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.659593,
      -0.665427
    ],
    "coordinates": [
      [
        35.659149,
        -0.665788
      ],
      [
        35.659097,
        -0.665212
      ],
      [
        35.660034,
        -0.665063
      ],
      [
        35.660089,
        -0.665647
      ]
    ]
  },
  {
    "id": "carre-a28",
    "code": "A28",
    "name": "Carré A28",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 850 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.659537,
      -0.664831
    ],
    "coordinates": [
      [
        35.660034,
        -0.665063
      ],
      [
        35.659097,
        -0.665212
      ],
      [
        35.659046,
        -0.66459
      ],
      [
        35.659979,
        -0.664458
      ]
    ]
  },
  {
    "id": "carre-a29",
    "code": "A29",
    "name": "Carré A29",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 774 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.659487,
      -0.664221
    ],
    "coordinates": [
      [
        35.658991,
        -0.663983
      ],
      [
        35.659934,
        -0.663856
      ],
      [
        35.659979,
        -0.664458
      ],
      [
        35.659046,
        -0.66459
      ]
    ]
  },
  {
    "id": "carre-a30",
    "code": "A30",
    "name": "Carré A30",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 996 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.659427,
      -0.663557
    ],
    "coordinates": [
      [
        35.658991,
        -0.663983
      ],
      [
        35.658917,
        -0.663262
      ],
      [
        35.659865,
        -0.663127
      ],
      [
        35.659934,
        -0.663856
      ]
    ]
  },
  {
    "id": "carre-a31",
    "code": "A31",
    "name": "Carré A31",
    "sector": "Partie A",
    "subtitle": "Partie A · ~8 254 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.659349,
      -0.66277
    ],
    "coordinates": [
      [
        35.659865,
        -0.663127
      ],
      [
        35.658917,
        -0.663262
      ],
      [
        35.658821,
        -0.662428
      ],
      [
        35.65897,
        -0.662408
      ],
      [
        35.659782,
        -0.662266
      ]
    ]
  },
  {
    "id": "carre-a32",
    "code": "A32",
    "name": "Carré A32",
    "sector": "Partie A",
    "subtitle": "Partie A · ~2 258 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658781,
      -0.667335
    ],
    "coordinates": [
      [
        35.658379,
        -0.667589
      ],
      [
        35.658347,
        -0.667282
      ],
      [
        35.659285,
        -0.66713
      ],
      [
        35.659303,
        -0.667294
      ]
    ]
  },
  {
    "id": "carre-a33",
    "code": "A33",
    "name": "Carré A33",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 004 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658781,
      -0.66689
    ],
    "coordinates": [
      [
        35.658346,
        -0.667277
      ],
      [
        35.658287,
        -0.666636
      ],
      [
        35.659219,
        -0.666512
      ],
      [
        35.659281,
        -0.667131
      ]
    ]
  },
  {
    "id": "carre-a34",
    "code": "A34",
    "name": "Carré A34",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 851 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658718,
      -0.666214
    ],
    "coordinates": [
      [
        35.658212,
        -0.665924
      ],
      [
        35.659149,
        -0.665788
      ],
      [
        35.659219,
        -0.666512
      ],
      [
        35.658287,
        -0.666636
      ]
    ]
  },
  {
    "id": "carre-a35",
    "code": "A35",
    "name": "Carré A35",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 556 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658653,
      -0.665565
    ],
    "coordinates": [
      [
        35.658212,
        -0.665924
      ],
      [
        35.658162,
        -0.665335
      ],
      [
        35.659097,
        -0.665212
      ],
      [
        35.659149,
        -0.665788
      ]
    ]
  },
  {
    "id": "carre-a36",
    "code": "A36",
    "name": "Carré A36",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 848 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658604,
      -0.664968
    ],
    "coordinates": [
      [
        35.659097,
        -0.665212
      ],
      [
        35.658162,
        -0.665335
      ],
      [
        35.658099,
        -0.664739
      ],
      [
        35.659046,
        -0.66459
      ]
    ]
  },
  {
    "id": "carre-a37",
    "code": "A37",
    "name": "Carré A37",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 908 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658543,
      -0.66436
    ],
    "coordinates": [
      [
        35.65804,
        -0.664127
      ],
      [
        35.658991,
        -0.663983
      ],
      [
        35.659046,
        -0.66459
      ],
      [
        35.658099,
        -0.664739
      ]
    ]
  },
  {
    "id": "carre-a38",
    "code": "A38",
    "name": "Carré A38",
    "sector": "Partie A",
    "subtitle": "Partie A · ~7 016 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.658479,
      -0.663694
    ],
    "coordinates": [
      [
        35.65804,
        -0.664127
      ],
      [
        35.65797,
        -0.663401
      ],
      [
        35.658917,
        -0.663262
      ],
      [
        35.658991,
        -0.663983
      ]
    ]
  },
  {
    "id": "carre-a39",
    "code": "A39",
    "name": "Carré A39",
    "sector": "Partie A",
    "subtitle": "Partie A · ~8 011 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.6584,
      -0.662915
    ],
    "coordinates": [
      [
        35.658917,
        -0.663262
      ],
      [
        35.65797,
        -0.663401
      ],
      [
        35.657893,
        -0.662563
      ],
      [
        35.658821,
        -0.662428
      ]
    ]
  },
  {
    "id": "carre-a40",
    "code": "A40",
    "name": "Carré A40",
    "sector": "Partie A",
    "subtitle": "Partie A · ~1 970 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657831,
      -0.6681
    ],
    "coordinates": [
      [
        35.657509,
        -0.668399
      ],
      [
        35.65747,
        -0.668033
      ],
      [
        35.658425,
        -0.667878
      ],
      [
        35.658429,
        -0.667915
      ]
    ]
  },
  {
    "id": "carre-a41",
    "code": "A41",
    "name": "Carré A41",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 650 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657916,
      -0.667626
    ],
    "coordinates": [
      [
        35.657409,
        -0.66739
      ],
      [
        35.658346,
        -0.667277
      ],
      [
        35.658425,
        -0.667878
      ],
      [
        35.657462,
        -0.667957
      ]
    ]
  },
  {
    "id": "carre-a42",
    "code": "A42",
    "name": "Carré A42",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 051 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657848,
      -0.667018
    ],
    "coordinates": [
      [
        35.657409,
        -0.66739
      ],
      [
        35.65734,
        -0.666772
      ],
      [
        35.658287,
        -0.666636
      ],
      [
        35.658346,
        -0.667277
      ]
    ]
  },
  {
    "id": "carre-a43",
    "code": "A43",
    "name": "Carré A43",
    "sector": "Partie A",
    "subtitle": "Partie A · ~6 912 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657779,
      -0.666343
    ],
    "coordinates": [
      [
        35.657288,
        -0.666033
      ],
      [
        35.658212,
        -0.665924
      ],
      [
        35.658287,
        -0.666636
      ],
      [
        35.65734,
        -0.666772
      ]
    ]
  },
  {
    "id": "carre-a44",
    "code": "A44",
    "name": "Carré A44",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 490 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657726,
      -0.665686
    ],
    "coordinates": [
      [
        35.657288,
        -0.666033
      ],
      [
        35.657237,
        -0.665455
      ],
      [
        35.658162,
        -0.665335
      ],
      [
        35.658212,
        -0.665924
      ]
    ]
  },
  {
    "id": "carre-a45",
    "code": "A45",
    "name": "Carré A45",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 431 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657682,
      -0.665103
    ],
    "coordinates": [
      [
        35.658162,
        -0.665335
      ],
      [
        35.657237,
        -0.665455
      ],
      [
        35.657204,
        -0.66526
      ],
      [
        35.657265,
        -0.664895
      ],
      [
        35.657254,
        -0.664857
      ],
      [
        35.658099,
        -0.664739
      ]
    ]
  },
  {
    "id": "carre-a46",
    "code": "A46",
    "name": "Carré A46",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 773 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657613,
      -0.664484
    ],
    "coordinates": [
      [
        35.657141,
        -0.664221
      ],
      [
        35.65804,
        -0.664127
      ],
      [
        35.658099,
        -0.664739
      ],
      [
        35.657254,
        -0.664857
      ],
      [
        35.657108,
        -0.664391
      ]
    ]
  },
  {
    "id": "carre-a47",
    "code": "A47",
    "name": "Carré A47",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 775 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.65761,
      -0.663826
    ],
    "coordinates": [
      [
        35.657141,
        -0.664221
      ],
      [
        35.657283,
        -0.663492
      ],
      [
        35.65797,
        -0.663401
      ],
      [
        35.65804,
        -0.664127
      ]
    ]
  },
  {
    "id": "carre-a48",
    "code": "A48",
    "name": "Carré A48",
    "sector": "Partie A",
    "subtitle": "Partie A · ~4 677 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657649,
      -0.663063
    ],
    "coordinates": [
      [
        35.65797,
        -0.663401
      ],
      [
        35.657283,
        -0.663492
      ],
      [
        35.65744,
        -0.662685
      ],
      [
        35.657893,
        -0.662563
      ]
    ]
  },
  {
    "id": "carre-a49",
    "code": "A49",
    "name": "Carré A49",
    "sector": "Partie A",
    "subtitle": "Partie A · ~4 570 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657014,
      -0.668374
    ],
    "coordinates": [
      [
        35.656616,
        -0.668833
      ],
      [
        35.656618,
        -0.668171
      ],
      [
        35.65747,
        -0.668033
      ],
      [
        35.657509,
        -0.668399
      ]
    ]
  },
  {
    "id": "carre-a50",
    "code": "A50",
    "name": "Carré A50",
    "sector": "Partie A",
    "subtitle": "Partie A · ~5 189 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657041,
      -0.667785
    ],
    "coordinates": [
      [
        35.656618,
        -0.668171
      ],
      [
        35.656674,
        -0.667509
      ],
      [
        35.657401,
        -0.667391
      ],
      [
        35.65747,
        -0.668033
      ]
    ]
  },
  {
    "id": "carre-a51",
    "code": "A51",
    "name": "Carré A51",
    "sector": "Partie A",
    "subtitle": "Partie A · ~3 845 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657085,
      -0.667179
    ],
    "coordinates": [
      [
        35.656678,
        -0.667547
      ],
      [
        35.656929,
        -0.666839
      ],
      [
        35.65734,
        -0.666772
      ],
      [
        35.65741,
        -0.667429
      ]
    ]
  },
  {
    "id": "carre-a52",
    "code": "A52",
    "name": "Carré A52",
    "sector": "Partie A",
    "subtitle": "Partie A · ~1 900 m²",
    "color": "#14532D",
    "fillColor": "#166534",
    "center": [
      35.657169,
      -0.66652
    ],
    "coordinates": [
      [
        35.65693,
        -0.666856
      ],
      [
        35.65718,
        -0.666051
      ],
      [
        35.657261,
        -0.666037
      ],
      [
        35.657342,
        -0.666789
      ]
    ]
  },
  {
    "id": "carre-b06",
    "code": "B06",
    "name": "Carré B06",
    "sector": "Partie B",
    "subtitle": "Partie B · ~5 940 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.663008,
      -0.661381
    ],
    "coordinates": [
      [
        35.663472,
        -0.660979
      ],
      [
        35.663411,
        -0.661666
      ],
      [
        35.662613,
        -0.661796
      ],
      [
        35.662542,
        -0.661119
      ]
    ]
  },
  {
    "id": "carre-b05",
    "code": "B05",
    "name": "Carré B05",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 723 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.662974,
      -0.660697
    ],
    "coordinates": [
      [
        35.663411,
        -0.660271
      ],
      [
        35.663472,
        -0.660979
      ],
      [
        35.662542,
        -0.661119
      ],
      [
        35.662467,
        -0.660423
      ]
    ]
  },
  {
    "id": "carre-b04",
    "code": "B04",
    "name": "Carré B04",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 050 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.6629,
      -0.659982
    ],
    "coordinates": [
      [
        35.663332,
        -0.659541
      ],
      [
        35.663411,
        -0.660271
      ],
      [
        35.662467,
        -0.660423
      ],
      [
        35.66239,
        -0.659693
      ]
    ]
  },
  {
    "id": "carre-b03",
    "code": "B03",
    "name": "Carré B03",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 930 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.662823,
      -0.659258
    ],
    "coordinates": [
      [
        35.663254,
        -0.658822
      ],
      [
        35.663332,
        -0.659541
      ],
      [
        35.66239,
        -0.659693
      ],
      [
        35.662314,
        -0.658974
      ]
    ]
  },
  {
    "id": "carre-b02",
    "code": "B02",
    "name": "Carré B02",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 665 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.662747,
      -0.658552
    ],
    "coordinates": [
      [
        35.663254,
        -0.658822
      ],
      [
        35.662314,
        -0.658974
      ],
      [
        35.66224,
        -0.658277
      ],
      [
        35.663184,
        -0.658136
      ]
    ]
  },
  {
    "id": "carre-b12",
    "code": "B12",
    "name": "Carré B12",
    "sector": "Partie B",
    "subtitle": "Partie B · ~5 853 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.662154,
      -0.661522
    ],
    "coordinates": [
      [
        35.662542,
        -0.661119
      ],
      [
        35.662613,
        -0.661796
      ],
      [
        35.661763,
        -0.661923
      ],
      [
        35.661696,
        -0.66125
      ]
    ]
  },
  {
    "id": "carre-b11",
    "code": "B11",
    "name": "Carré B11",
    "sector": "Partie B",
    "subtitle": "Partie B · ~5 979 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.662084,
      -0.660838
    ],
    "coordinates": [
      [
        35.662467,
        -0.660423
      ],
      [
        35.662542,
        -0.661119
      ],
      [
        35.661696,
        -0.66125
      ],
      [
        35.661626,
        -0.660561
      ]
    ]
  },
  {
    "id": "carre-b10",
    "code": "B10",
    "name": "Carré B10",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 224 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.66201,
      -0.66013
    ],
    "coordinates": [
      [
        35.66239,
        -0.659693
      ],
      [
        35.662467,
        -0.660423
      ],
      [
        35.661626,
        -0.660561
      ],
      [
        35.661554,
        -0.659842
      ]
    ]
  },
  {
    "id": "carre-b09",
    "code": "B09",
    "name": "Carré B09",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 191 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661934,
      -0.659406
    ],
    "coordinates": [
      [
        35.662314,
        -0.658974
      ],
      [
        35.66239,
        -0.659693
      ],
      [
        35.661554,
        -0.659842
      ],
      [
        35.661481,
        -0.659113
      ]
    ]
  },
  {
    "id": "carre-b08",
    "code": "B08",
    "name": "Carré B08",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 033 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661859,
      -0.65869
    ],
    "coordinates": [
      [
        35.662314,
        -0.658974
      ],
      [
        35.661481,
        -0.659113
      ],
      [
        35.661408,
        -0.658393
      ],
      [
        35.66224,
        -0.658277
      ]
    ]
  },
  {
    "id": "carre-b07",
    "code": "B07",
    "name": "Carré B07",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 219 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661778,
      -0.657973
    ],
    "coordinates": [
      [
        35.662164,
        -0.657567
      ],
      [
        35.66224,
        -0.658277
      ],
      [
        35.661408,
        -0.658393
      ],
      [
        35.661311,
        -0.657658
      ]
    ]
  },
  {
    "id": "carre-b18",
    "code": "B18",
    "name": "Carré B18",
    "sector": "Partie B",
    "subtitle": "Partie B · ~5 672 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661317,
      -0.661651
    ],
    "coordinates": [
      [
        35.661671,
        -0.661937
      ],
      [
        35.660935,
        -0.662051
      ],
      [
        35.660872,
        -0.66138
      ],
      [
        35.661696,
        -0.66125
      ],
      [
        35.661763,
        -0.661923
      ]
    ]
  },
  {
    "id": "carre-b17",
    "code": "B17",
    "name": "Carré B17",
    "sector": "Partie B",
    "subtitle": "Partie B · ~5 860 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661247,
      -0.660969
    ],
    "coordinates": [
      [
        35.661626,
        -0.660561
      ],
      [
        35.661696,
        -0.66125
      ],
      [
        35.660872,
        -0.66138
      ],
      [
        35.660795,
        -0.660685
      ]
    ]
  },
  {
    "id": "carre-b16",
    "code": "B16",
    "name": "Carré B16",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 109 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661173,
      -0.660265
    ],
    "coordinates": [
      [
        35.661554,
        -0.659842
      ],
      [
        35.661626,
        -0.660561
      ],
      [
        35.660795,
        -0.660685
      ],
      [
        35.660716,
        -0.659973
      ]
    ]
  },
  {
    "id": "carre-b15",
    "code": "B15",
    "name": "Carré B15",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 269 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661097,
      -0.659543
    ],
    "coordinates": [
      [
        35.661481,
        -0.659113
      ],
      [
        35.661554,
        -0.659842
      ],
      [
        35.660716,
        -0.659973
      ],
      [
        35.660638,
        -0.659244
      ]
    ]
  },
  {
    "id": "carre-b14",
    "code": "B14",
    "name": "Carré B14",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 380 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.661018,
      -0.658809
    ],
    "coordinates": [
      [
        35.661481,
        -0.659113
      ],
      [
        35.660638,
        -0.659244
      ],
      [
        35.660561,
        -0.658484
      ],
      [
        35.661408,
        -0.658393
      ]
    ]
  },
  {
    "id": "carre-b13",
    "code": "B13",
    "name": "Carré B13",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 162 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660945,
      -0.658078
    ],
    "coordinates": [
      [
        35.660491,
        -0.657771
      ],
      [
        35.661311,
        -0.657658
      ],
      [
        35.661408,
        -0.658393
      ],
      [
        35.660561,
        -0.658484
      ]
    ]
  },
  {
    "id": "carre-b24",
    "code": "B24",
    "name": "Carré B24",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 315 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660442,
      -0.661786
    ],
    "coordinates": [
      [
        35.65994,
        -0.661527
      ],
      [
        35.660872,
        -0.66138
      ],
      [
        35.660935,
        -0.662051
      ],
      [
        35.66002,
        -0.662192
      ]
    ]
  },
  {
    "id": "carre-b23",
    "code": "B23",
    "name": "Carré B23",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 636 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660369,
      -0.661104
    ],
    "coordinates": [
      [
        35.659872,
        -0.660823
      ],
      [
        35.660795,
        -0.660685
      ],
      [
        35.660872,
        -0.66138
      ],
      [
        35.65994,
        -0.661527
      ]
    ]
  },
  {
    "id": "carre-b22",
    "code": "B22",
    "name": "Carré B22",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 667 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660297,
      -0.6604
    ],
    "coordinates": [
      [
        35.659801,
        -0.660117
      ],
      [
        35.660716,
        -0.659973
      ],
      [
        35.660795,
        -0.660685
      ],
      [
        35.659872,
        -0.660823
      ]
    ]
  },
  {
    "id": "carre-b21",
    "code": "B21",
    "name": "Carré B21",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 838 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660219,
      -0.65968
    ],
    "coordinates": [
      [
        35.659723,
        -0.659386
      ],
      [
        35.660638,
        -0.659244
      ],
      [
        35.660716,
        -0.659973
      ],
      [
        35.659801,
        -0.660117
      ]
    ]
  },
  {
    "id": "carre-b20",
    "code": "B20",
    "name": "Carré B20",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 298 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660138,
      -0.658925
    ],
    "coordinates": [
      [
        35.659645,
        -0.658583
      ],
      [
        35.660561,
        -0.658484
      ],
      [
        35.660638,
        -0.659244
      ],
      [
        35.659723,
        -0.659386
      ]
    ]
  },
  {
    "id": "carre-b19",
    "code": "B19",
    "name": "Carré B19",
    "sector": "Partie B",
    "subtitle": "Partie B · ~6 653 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.660066,
      -0.658178
    ],
    "coordinates": [
      [
        35.659566,
        -0.657877
      ],
      [
        35.660491,
        -0.657771
      ],
      [
        35.660561,
        -0.658484
      ],
      [
        35.659645,
        -0.658583
      ]
    ]
  },
  {
    "id": "carre-b30",
    "code": "B30",
    "name": "Carré B30",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 498 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.659457,
      -0.661963
    ],
    "coordinates": [
      [
        35.65994,
        -0.661527
      ],
      [
        35.66002,
        -0.662192
      ],
      [
        35.659782,
        -0.662266
      ],
      [
        35.65897,
        -0.662408
      ],
      [
        35.658912,
        -0.66169
      ]
    ]
  },
  {
    "id": "carre-b29",
    "code": "B29",
    "name": "Carré B29",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 481 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.659388,
      -0.661254
    ],
    "coordinates": [
      [
        35.659872,
        -0.660823
      ],
      [
        35.65994,
        -0.661527
      ],
      [
        35.658912,
        -0.66169
      ],
      [
        35.658834,
        -0.660978
      ]
    ]
  },
  {
    "id": "carre-b28",
    "code": "B28",
    "name": "Carré B28",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 476 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.659317,
      -0.660549
    ],
    "coordinates": [
      [
        35.659801,
        -0.660117
      ],
      [
        35.659872,
        -0.660823
      ],
      [
        35.658834,
        -0.660978
      ],
      [
        35.658756,
        -0.660281
      ]
    ]
  },
  {
    "id": "carre-b27",
    "code": "B27",
    "name": "Carré B27",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 828 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.659241,
      -0.659832
    ],
    "coordinates": [
      [
        35.659723,
        -0.659386
      ],
      [
        35.659801,
        -0.660117
      ],
      [
        35.658756,
        -0.660281
      ],
      [
        35.658686,
        -0.659541
      ]
    ]
  },
  {
    "id": "carre-b26",
    "code": "B26",
    "name": "Carré B26",
    "sector": "Partie B",
    "subtitle": "Partie B · ~8 757 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.659158,
      -0.659052
    ],
    "coordinates": [
      [
        35.659645,
        -0.658583
      ],
      [
        35.659723,
        -0.659386
      ],
      [
        35.658686,
        -0.659541
      ],
      [
        35.658598,
        -0.658696
      ]
    ]
  },
  {
    "id": "carre-b25",
    "code": "B25",
    "name": "Carré B25",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 461 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.659085,
      -0.658288
    ],
    "coordinates": [
      [
        35.659566,
        -0.657877
      ],
      [
        35.659645,
        -0.658583
      ],
      [
        35.658598,
        -0.658696
      ],
      [
        35.658529,
        -0.657996
      ],
      [
        35.659515,
        -0.657883
      ]
    ]
  },
  {
    "id": "carre-b36",
    "code": "B36",
    "name": "Carré B36",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 657 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.658407,
      -0.662136
    ],
    "coordinates": [
      [
        35.657893,
        -0.662563
      ],
      [
        35.657833,
        -0.661888
      ],
      [
        35.658912,
        -0.66169
      ],
      [
        35.65897,
        -0.662408
      ],
      [
        35.658821,
        -0.662428
      ]
    ]
  },
  {
    "id": "carre-b35",
    "code": "B35",
    "name": "Carré B35",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 933 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.658328,
      -0.661435
    ],
    "coordinates": [
      [
        35.657833,
        -0.661888
      ],
      [
        35.657727,
        -0.661193
      ],
      [
        35.658834,
        -0.660978
      ],
      [
        35.658912,
        -0.66169
      ]
    ]
  },
  {
    "id": "carre-b34",
    "code": "B34",
    "name": "Carré B34",
    "sector": "Partie B",
    "subtitle": "Partie B · ~7 253 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.658296,
      -0.660733
    ],
    "coordinates": [
      [
        35.657727,
        -0.661193
      ],
      [
        35.657885,
        -0.660419
      ],
      [
        35.658756,
        -0.660281
      ],
      [
        35.658834,
        -0.660978
      ]
    ]
  },
  {
    "id": "carre-b33",
    "code": "B33",
    "name": "Carré B33",
    "sector": "Partie B",
    "subtitle": "Partie B · ~5 775 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.658341,
      -0.659987
    ],
    "coordinates": [
      [
        35.657885,
        -0.660419
      ],
      [
        35.658047,
        -0.659626
      ],
      [
        35.658686,
        -0.659541
      ],
      [
        35.658756,
        -0.660281
      ]
    ]
  },
  {
    "id": "carre-b32",
    "code": "B32",
    "name": "Carré B32",
    "sector": "Partie B",
    "subtitle": "Partie B · ~4 398 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.658387,
      -0.659186
    ],
    "coordinates": [
      [
        35.658047,
        -0.659626
      ],
      [
        35.65823,
        -0.658725
      ],
      [
        35.658598,
        -0.658696
      ],
      [
        35.658686,
        -0.659541
      ]
    ]
  },
  {
    "id": "carre-b31",
    "code": "B31",
    "name": "Carré B31",
    "sector": "Partie B",
    "subtitle": "Partie B · ~1 833 m²",
    "color": "#1E3A8A",
    "fillColor": "#1D4ED8",
    "center": [
      35.658431,
      -0.658408
    ],
    "coordinates": [
      [
        35.65823,
        -0.658725
      ],
      [
        35.658372,
        -0.658029
      ],
      [
        35.658529,
        -0.657996
      ],
      [
        35.658598,
        -0.658696
      ]
    ]
  },
  {
    "id": "carre-c01",
    "code": "C01",
    "name": "Carré C01",
    "sector": "Partie C",
    "subtitle": "Partie C · ~6 148 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.662576,
      -0.657109
    ],
    "coordinates": [
      [
        35.662993,
        -0.656727
      ],
      [
        35.66307,
        -0.657386
      ],
      [
        35.662157,
        -0.657494
      ],
      [
        35.662086,
        -0.656828
      ]
    ]
  },
  {
    "id": "carre-c07",
    "code": "C07",
    "name": "Carré C07",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 880 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.662503,
      -0.656459
    ],
    "coordinates": [
      [
        35.662017,
        -0.656186
      ],
      [
        35.662919,
        -0.656093
      ],
      [
        35.662993,
        -0.656727
      ],
      [
        35.662086,
        -0.656828
      ]
    ]
  },
  {
    "id": "carre-c13",
    "code": "C13",
    "name": "Carré C13",
    "sector": "Partie C",
    "subtitle": "Partie C · ~4 714 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.662356,
      -0.655855
    ],
    "coordinates": [
      [
        35.662017,
        -0.656186
      ],
      [
        35.66195,
        -0.655552
      ],
      [
        35.662496,
        -0.655487
      ],
      [
        35.662919,
        -0.656093
      ]
    ]
  },
  {
    "id": "carre-c02",
    "code": "C02",
    "name": "Carré C02",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 780 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661699,
      -0.657212
    ],
    "coordinates": [
      [
        35.661252,
        -0.65692
      ],
      [
        35.662086,
        -0.656828
      ],
      [
        35.662157,
        -0.657494
      ],
      [
        35.661306,
        -0.657602
      ]
    ]
  },
  {
    "id": "carre-c08",
    "code": "C08",
    "name": "Carré C08",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 396 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661639,
      -0.656554
    ],
    "coordinates": [
      [
        35.6612,
        -0.656277
      ],
      [
        35.662017,
        -0.656186
      ],
      [
        35.662086,
        -0.656828
      ],
      [
        35.661252,
        -0.65692
      ]
    ]
  },
  {
    "id": "carre-c14",
    "code": "C14",
    "name": "Carré C14",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 196 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.66158,
      -0.655917
    ],
    "coordinates": [
      [
        35.66115,
        -0.655648
      ],
      [
        35.66195,
        -0.655552
      ],
      [
        35.662017,
        -0.656186
      ],
      [
        35.6612,
        -0.656277
      ]
    ]
  },
  {
    "id": "carre-c19",
    "code": "C19",
    "name": "Carré C19",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 328 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661519,
      -0.65527
    ],
    "coordinates": [
      [
        35.661097,
        -0.654984
      ],
      [
        35.661878,
        -0.654892
      ],
      [
        35.66195,
        -0.655552
      ],
      [
        35.66115,
        -0.655648
      ]
    ]
  },
  {
    "id": "carre-c24",
    "code": "C24",
    "name": "Carré C24",
    "sector": "Partie C",
    "subtitle": "Partie C · ~4 963 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.66146,
      -0.654624
    ],
    "coordinates": [
      [
        35.661047,
        -0.654355
      ],
      [
        35.661817,
        -0.654263
      ],
      [
        35.661878,
        -0.654892
      ],
      [
        35.661097,
        -0.654984
      ]
    ]
  },
  {
    "id": "carre-c27",
    "code": "C27",
    "name": "Carré C27",
    "sector": "Partie C",
    "subtitle": "Partie C · ~4 937 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661385,
      -0.65399
    ],
    "coordinates": [
      [
        35.660993,
        -0.653679
      ],
      [
        35.661576,
        -0.65362
      ],
      [
        35.661646,
        -0.65369
      ],
      [
        35.661742,
        -0.653851
      ],
      [
        35.66179,
        -0.653974
      ],
      [
        35.661817,
        -0.654263
      ],
      [
        35.661047,
        -0.654355
      ]
    ]
  },
  {
    "id": "carre-c03",
    "code": "C03",
    "name": "Carré C03",
    "sector": "Partie C",
    "subtitle": "Partie C · ~6 281 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660828,
      -0.657318
    ],
    "coordinates": [
      [
        35.661252,
        -0.65692
      ],
      [
        35.661306,
        -0.657602
      ],
      [
        35.660409,
        -0.657719
      ],
      [
        35.660347,
        -0.657031
      ]
    ]
  },
  {
    "id": "carre-c09",
    "code": "C09",
    "name": "Carré C09",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 895 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660775,
      -0.656654
    ],
    "coordinates": [
      [
        35.6612,
        -0.656277
      ],
      [
        35.661252,
        -0.65692
      ],
      [
        35.660347,
        -0.657031
      ],
      [
        35.660303,
        -0.656386
      ]
    ]
  },
  {
    "id": "carre-c15",
    "code": "C15",
    "name": "Carré C15",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 758 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660726,
      -0.656015
    ],
    "coordinates": [
      [
        35.66115,
        -0.655648
      ],
      [
        35.6612,
        -0.656277
      ],
      [
        35.660303,
        -0.656386
      ],
      [
        35.660255,
        -0.65575
      ]
    ]
  },
  {
    "id": "carre-c20",
    "code": "C20",
    "name": "Carré C20",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 992 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660677,
      -0.655369
    ],
    "coordinates": [
      [
        35.661097,
        -0.654984
      ],
      [
        35.66115,
        -0.655648
      ],
      [
        35.660255,
        -0.65575
      ],
      [
        35.660203,
        -0.655096
      ]
    ]
  },
  {
    "id": "carre-c25",
    "code": "C25",
    "name": "Carré C25",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 753 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660624,
      -0.654723
    ],
    "coordinates": [
      [
        35.661047,
        -0.654355
      ],
      [
        35.661097,
        -0.654984
      ],
      [
        35.660203,
        -0.655096
      ],
      [
        35.660154,
        -0.654458
      ]
    ]
  },
  {
    "id": "carre-c28",
    "code": "C28",
    "name": "Carré C28",
    "sector": "Partie C",
    "subtitle": "Partie C · ~6 080 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660575,
      -0.654071
    ],
    "coordinates": [
      [
        35.660993,
        -0.653679
      ],
      [
        35.661047,
        -0.654355
      ],
      [
        35.660154,
        -0.654458
      ],
      [
        35.660103,
        -0.653792
      ]
    ]
  },
  {
    "id": "carre-c04",
    "code": "C04",
    "name": "Carré C04",
    "sector": "Partie C",
    "subtitle": "Partie C · ~6 209 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659932,
      -0.657427
    ],
    "coordinates": [
      [
        35.659509,
        -0.657816
      ],
      [
        35.659456,
        -0.65714
      ],
      [
        35.660347,
        -0.657031
      ],
      [
        35.660409,
        -0.657719
      ]
    ]
  },
  {
    "id": "carre-c10",
    "code": "C10",
    "name": "Carré C10",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 853 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659878,
      -0.656763
    ],
    "coordinates": [
      [
        35.659456,
        -0.65714
      ],
      [
        35.659406,
        -0.656496
      ],
      [
        35.660303,
        -0.656386
      ],
      [
        35.660347,
        -0.657031
      ]
    ]
  },
  {
    "id": "carre-c16",
    "code": "C16",
    "name": "Carré C16",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 843 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659829,
      -0.656121
    ],
    "coordinates": [
      [
        35.659406,
        -0.656496
      ],
      [
        35.659355,
        -0.655852
      ],
      [
        35.660255,
        -0.65575
      ],
      [
        35.660303,
        -0.656386
      ]
    ]
  },
  {
    "id": "carre-c31",
    "code": "C31",
    "name": "Carré C31",
    "sector": "Partie C",
    "subtitle": "Partie C · ~1 415 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.663175,
      -0.657126
    ],
    "coordinates": [
      [
        35.66307,
        -0.657386
      ],
      [
        35.662995,
        -0.656681
      ],
      [
        35.663461,
        -0.657312
      ]
    ]
  },
  {
    "id": "carre-c32",
    "code": "C32",
    "name": "Carré C32",
    "sector": "Partie C",
    "subtitle": "Partie C · ~2 961 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.662072,
      -0.655092
    ],
    "coordinates": [
      [
        35.661968,
        -0.655549
      ],
      [
        35.661834,
        -0.65425
      ],
      [
        35.662413,
        -0.655477
      ]
    ]
  },
  {
    "id": "carre-c21",
    "code": "C21",
    "name": "Carré C21",
    "sector": "Partie C",
    "subtitle": "Partie C · ~3 199 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660008,
      -0.655442
    ],
    "coordinates": [
      [
        35.659816,
        -0.655821
      ],
      [
        35.659743,
        -0.655137
      ],
      [
        35.660199,
        -0.655063
      ],
      [
        35.660273,
        -0.655747
      ]
    ]
  },
  {
    "id": "carre-c22",
    "code": "C22",
    "name": "Carré C22",
    "sector": "Partie C",
    "subtitle": "Partie C · ~3 199 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659551,
      -0.655516
    ],
    "coordinates": [
      [
        35.65936,
        -0.655895
      ],
      [
        35.659286,
        -0.655211
      ],
      [
        35.659743,
        -0.655137
      ],
      [
        35.659816,
        -0.655821
      ]
    ]
  },
  {
    "id": "carre-c26",
    "code": "C26",
    "name": "Carré C26",
    "sector": "Partie C",
    "subtitle": "Partie C · ~5 927 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659767,
      -0.654839
    ],
    "coordinates": [
      [
        35.659309,
        -0.655241
      ],
      [
        35.659345,
        -0.654566
      ],
      [
        35.660171,
        -0.654432
      ],
      [
        35.660242,
        -0.65509
      ]
    ]
  },
  {
    "id": "carre-c30",
    "code": "C30",
    "name": "Carré C30",
    "sector": "Partie C",
    "subtitle": "Partie C · ~1 193 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659606,
      -0.654382
    ],
    "coordinates": [
      [
        35.659345,
        -0.654566
      ],
      [
        35.659568,
        -0.654106
      ],
      [
        35.659904,
        -0.654475
      ]
    ]
  },
  {
    "id": "carre-c29",
    "code": "C29",
    "name": "Carré C29",
    "sector": "Partie C",
    "subtitle": "Partie C · ~2 425 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659932,
      -0.654162
    ],
    "coordinates": [
      [
        35.659904,
        -0.654475
      ],
      [
        35.659568,
        -0.654106
      ],
      [
        35.660102,
        -0.653784
      ],
      [
        35.660171,
        -0.654432
      ]
    ]
  },
  {
    "id": "carre-c05",
    "code": "C05",
    "name": "Carré C05",
    "sector": "Partie C",
    "subtitle": "Partie C · ~2 960 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659276,
      -0.657544
    ],
    "coordinates": [
      [
        35.659087,
        -0.657933
      ],
      [
        35.659063,
        -0.657204
      ],
      [
        35.659437,
        -0.657143
      ],
      [
        35.659514,
        -0.657864
      ]
    ]
  },
  {
    "id": "carre-c06",
    "code": "C06",
    "name": "Carré C06",
    "sector": "Partie C",
    "subtitle": "Partie C · ~4 564 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.658765,
      -0.657633
    ],
    "coordinates": [
      [
        35.658397,
        -0.658045
      ],
      [
        35.658517,
        -0.657292
      ],
      [
        35.659063,
        -0.657204
      ],
      [
        35.659087,
        -0.657933
      ]
    ]
  },
  {
    "id": "carre-c11",
    "code": "C11",
    "name": "Carré C11",
    "sector": "Partie C",
    "subtitle": "Partie C · ~2 343 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.659255,
      -0.656876
    ],
    "coordinates": [
      [
        35.659086,
        -0.657235
      ],
      [
        35.659085,
        -0.656548
      ],
      [
        35.659387,
        -0.656499
      ],
      [
        35.65946,
        -0.657175
      ]
    ]
  },
  {
    "id": "carre-c12",
    "code": "C12",
    "name": "Carré C12",
    "sector": "Partie C",
    "subtitle": "Partie C · ~3 606 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.658824,
      -0.656946
    ],
    "coordinates": [
      [
        35.658511,
        -0.657328
      ],
      [
        35.658617,
        -0.656624
      ],
      [
        35.659085,
        -0.656548
      ],
      [
        35.659086,
        -0.657235
      ]
    ]
  },
  {
    "id": "carre-c17",
    "code": "C17",
    "name": "Carré C17",
    "sector": "Partie C",
    "subtitle": "Partie C · ~1 726 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.65925,
      -0.656229
    ],
    "coordinates": [
      [
        35.659125,
        -0.656577
      ],
      [
        35.659124,
        -0.655889
      ],
      [
        35.659337,
        -0.655855
      ],
      [
        35.65941,
        -0.656531
      ]
    ]
  },
  {
    "id": "carre-c18",
    "code": "C18",
    "name": "Carré C18",
    "sector": "Partie C",
    "subtitle": "Partie C · ~3 184 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.658893,
      -0.656284
    ],
    "coordinates": [
      [
        35.658612,
        -0.65666
      ],
      [
        35.658717,
        -0.655955
      ],
      [
        35.659124,
        -0.655889
      ],
      [
        35.659125,
        -0.656577
      ]
    ]
  },
  {
    "id": "carre-c23",
    "code": "C23",
    "name": "Carré C23",
    "sector": "Partie C",
    "subtitle": "Partie C · ~2 129 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.65912,
      -0.655717
    ],
    "coordinates": [
      [
        35.65871,
        -0.656
      ],
      [
        35.659291,
        -0.655255
      ],
      [
        35.65936,
        -0.655895
      ]
    ]
  },
  {
    "id": "carre-c33",
    "code": "C33",
    "name": "Carré C33",
    "sector": "Partie C",
    "subtitle": "Partie C · ~4 285 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660746,
      -0.653197
    ],
    "coordinates": [
      [
        35.660606,
        -0.653742
      ],
      [
        35.660481,
        -0.65258
      ],
      [
        35.660922,
        -0.652798
      ],
      [
        35.661016,
        -0.653675
      ]
    ]
  },
  {
    "id": "carre-c34",
    "code": "C34",
    "name": "Carré C34",
    "sector": "Partie C",
    "subtitle": "Partie C · ~1 979 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660404,
      -0.653492
    ],
    "coordinates": [
      [
        35.660124,
        -0.65382
      ],
      [
        35.660499,
        -0.652912
      ],
      [
        35.660588,
        -0.653745
      ]
    ]
  },
  {
    "id": "carre-c35",
    "code": "C35",
    "name": "Carré C35",
    "sector": "Partie C",
    "subtitle": "Partie C · ~619 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660627,
      -0.652526
    ],
    "coordinates": [
      [
        35.66092,
        -0.652776
      ],
      [
        35.660464,
        -0.652247
      ],
      [
        35.660497,
        -0.652555
      ]
    ]
  },
  {
    "id": "carre-c36",
    "code": "C36",
    "name": "Carré C36",
    "sector": "Partie C",
    "subtitle": "Partie C · ~1 012 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.660373,
      -0.652753
    ],
    "coordinates": [
      [
        35.660496,
        -0.65289
      ],
      [
        35.660431,
        -0.652275
      ],
      [
        35.660192,
        -0.653095
      ]
    ]
  },
  {
    "id": "carre-c37",
    "code": "C37",
    "name": "Carré C37",
    "sector": "Partie C",
    "subtitle": "Partie C · ~21 160 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.66236,
      -0.653593
    ],
    "coordinates": [
      [
        35.662294,
        -0.655536
      ],
      [
        35.661886,
        -0.651703
      ],
      [
        35.662421,
        -0.651617
      ],
      [
        35.662836,
        -0.655515
      ]
    ]
  },
  {
    "id": "carre-c38",
    "code": "C38",
    "name": "Carré C38",
    "sector": "Partie C",
    "subtitle": "Partie C · ~13 380 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661618,
      -0.652691
    ],
    "coordinates": [
      [
        35.661388,
        -0.653689
      ],
      [
        35.661152,
        -0.651822
      ],
      [
        35.661868,
        -0.651706
      ],
      [
        35.662067,
        -0.653579
      ]
    ]
  },
  {
    "id": "carre-c39",
    "code": "C39",
    "name": "Carré C39",
    "sector": "Partie C",
    "subtitle": "Partie C · ~15 236 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661773,
      -0.651086
    ],
    "coordinates": [
      [
        35.661206,
        -0.651819
      ],
      [
        35.661176,
        -0.650521
      ],
      [
        35.662284,
        -0.650341
      ],
      [
        35.662421,
        -0.651622
      ]
    ]
  },
  {
    "id": "carre-c40",
    "code": "C40",
    "name": "Carré C40",
    "sector": "Partie C",
    "subtitle": "Partie C · ~8 079 m²",
    "color": "#9A3412",
    "fillColor": "#C2410C",
    "center": [
      35.661784,
      -0.650012
    ],
    "coordinates": [
      [
        35.661249,
        -0.650525
      ],
      [
        35.661379,
        -0.649706
      ],
      [
        35.662168,
        -0.6494
      ],
      [
        35.662271,
        -0.65036
      ]
    ]
  }
];

export const CARRE_OPTIONS: string[] = CEMETERY_ZONES.map((z) => z.name);

export const REGION_BASE_OPTIONS: string[] = [
  'Partie A',
  'Partie B',
  'Partie C',
  'Secteur Nord',
  'Secteur Sud',
  'Secteur Est',
  'Secteur Ouest',
  'Secteur Centre',
];

export const ALLEE_OPTIONS: string[] = ['Allée 1', 'Allée 2', 'Allée 3', 'Allée 4'];

