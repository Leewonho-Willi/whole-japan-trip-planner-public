window.TripPlaces = [
  { nameKo: "일본", nameJa: "日本", aliases: ["japan", "nihon", "nippon"], center: [137.8, 37.8], zoom: 4.9, labelZoom: 4 },
  { nameKo: "홋카이도", nameJa: "北海道", aliases: ["hokkaido", "삿포로", "sapporo"], center: [141.3469, 43.0642], zoom: 8.2, labelZoom: 4 },
  { nameKo: "아오모리", nameJa: "青森", aliases: ["aomori"], center: [140.74, 40.8244], zoom: 10.4, labelZoom: 6 },
  { nameKo: "센다이", nameJa: "仙台", aliases: ["sendai", "미야기", "miyagi"], center: [140.8694, 38.2682], zoom: 10.6, labelZoom: 6 },
  { nameKo: "도쿄", nameJa: "東京", aliases: ["tokyo", "동경"], center: [139.7671, 35.6812], zoom: 11.2, labelZoom: 5 },
  { nameKo: "요코하마", nameJa: "横浜", aliases: ["yokohama", "가나가와", "kanagawa"], center: [139.638, 35.4437], zoom: 11.2, labelZoom: 7 },
  { nameKo: "가마쿠라", nameJa: "鎌倉", aliases: ["kamakura"], center: [139.5467, 35.3192], zoom: 12.2, labelZoom: 9 },
  { nameKo: "하코네", nameJa: "箱根", aliases: ["hakone"], center: [139.1069, 35.2324], zoom: 11.4, labelZoom: 9 },
  { nameKo: "후지산", nameJa: "富士山", aliases: ["fuji", "mt fuji", "후지"], center: [138.7274, 35.3606], zoom: 10.8, labelZoom: 7 },
  { nameKo: "나고야", nameJa: "名古屋", aliases: ["nagoya", "아이치", "aichi"], center: [136.8815, 35.1709], zoom: 11.2, labelZoom: 6 },
  { nameKo: "가나자와", nameJa: "金沢", aliases: ["kanazawa", "이시카와", "ishikawa"], center: [136.6562, 36.5613], zoom: 11, labelZoom: 7 },
  { nameKo: "교토", nameJa: "京都", aliases: ["kyoto"], center: [135.7681, 35.0116], zoom: 11.4, labelZoom: 6 },
  { nameKo: "오사카", nameJa: "大阪", aliases: ["osaka"], center: [135.5023, 34.6937], zoom: 11.4, labelZoom: 6 },
  { nameKo: "고베", nameJa: "神戸", aliases: ["kobe", "효고", "hyogo"], center: [135.1955, 34.6901], zoom: 11.2, labelZoom: 7 },
  { nameKo: "나라", nameJa: "奈良", aliases: ["nara"], center: [135.8048, 34.6851], zoom: 11.2, labelZoom: 7 },
  { nameKo: "히로시마", nameJa: "広島", aliases: ["hiroshima"], center: [132.4553, 34.3853], zoom: 11.2, labelZoom: 6 },
  { nameKo: "마쓰야마", nameJa: "松山", aliases: ["matsuyama", "에히메", "ehime"], center: [132.7656, 33.8392], zoom: 11, labelZoom: 7 },
  { nameKo: "후쿠오카", nameJa: "福岡", aliases: ["fukuoka", "하카타", "hakata"], center: [130.4017, 33.5902], zoom: 11.2, labelZoom: 6 },
  { nameKo: "나가사키", nameJa: "長崎", aliases: ["nagasaki"], center: [129.8779, 32.7503], zoom: 11, labelZoom: 7 },
  { nameKo: "가고시마", nameJa: "鹿児島", aliases: ["kagoshima"], center: [130.5571, 31.5966], zoom: 11, labelZoom: 7 },
  { nameKo: "오키나와", nameJa: "沖縄", aliases: ["okinawa", "나하", "naha"], center: [127.6792, 26.2124], zoom: 10.6, labelZoom: 5 }
];
window.TripRegions = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "홋카이도", color: "#7fc8d6", lineColor: "#4a9fb0" },
      geometry: { type: "Polygon", coordinates: [[[140.0,41.4],[140.8,45.7],[143.0,45.6],[145.8,44.4],[145.5,43.1],[143.4,41.7],[141.6,41.4],[140.0,41.4]]] }
    },
    {
      type: "Feature",
      properties: { name: "도호쿠", color: "#8fd3a8", lineColor: "#5ba774" },
      geometry: { type: "Polygon", coordinates: [[[139.2,36.7],[140.4,36.8],[141.0,37.8],[141.5,39.2],[141.8,40.4],[141.4,41.5],[140.1,41.3],[139.5,40.0],[139.1,38.3],[138.7,37.3],[139.2,36.7]]] }
    },
    {
      type: "Feature",
      properties: { name: "간토", color: "#f2c36b", lineColor: "#c79738" },
      geometry: { type: "Polygon", coordinates: [[[138.4,34.7],[139.2,34.4],[140.5,35.0],[140.9,36.0],[140.2,36.7],[139.0,36.5],[138.4,35.7],[138.4,34.7]]] }
    },
    {
      type: "Feature",
      properties: { name: "주부", color: "#b7a7e8", lineColor: "#8676bd" },
      geometry: { type: "Polygon", coordinates: [[[136.0,34.2],[137.4,34.7],[138.4,34.7],[138.6,35.8],[139.2,36.7],[138.0,37.7],[136.8,37.4],[136.0,36.2],[135.5,35.2],[136.0,34.2]]] }
    },
    {
      type: "Feature",
      properties: { name: "간사이", color: "#f09aa6", lineColor: "#bf6875" },
      geometry: { type: "Polygon", coordinates: [[[134.4,33.8],[135.7,34.2],[136.2,34.8],[136.0,35.7],[134.8,35.6],[134.4,34.7],[134.4,33.8]]] }
    },
    {
      type: "Feature",
      properties: { name: "주고쿠", color: "#efb17c", lineColor: "#bf7d45" },
      geometry: { type: "Polygon", coordinates: [[[130.8,33.7],[132.2,33.8],[134.4,33.9],[134.8,34.7],[133.5,35.2],[131.8,35.1],[130.8,34.5],[130.8,33.7]]] }
    },
    {
      type: "Feature",
      properties: { name: "시코쿠", color: "#c9d96a", lineColor: "#97a735" },
      geometry: { type: "Polygon", coordinates: [[[131.7,33.0],[132.8,32.8],[134.3,33.1],[135.0,33.6],[134.5,34.1],[132.9,34.1],[131.8,33.6],[131.7,33.0]]] }
    },
    {
      type: "Feature",
      properties: { name: "규슈", color: "#73c9b7", lineColor: "#3c9b8b" },
      geometry: { type: "Polygon", coordinates: [[[129.0,31.0],[130.4,30.8],[131.6,31.6],[132.0,32.8],[131.3,33.8],[130.1,33.8],[129.3,33.1],[129.0,31.0]]] }
    },
    {
      type: "Feature",
      properties: { name: "오키나와", color: "#82b7ef", lineColor: "#4f86bf" },
      geometry: { type: "MultiPolygon", coordinates: [[[[127.0,25.7],[128.6,25.7],[128.7,26.8],[127.0,26.9],[127.0,25.7]]],[[[122.8,24.0],[124.5,24.0],[124.5,25.0],[122.8,25.0],[122.8,24.0]]],[[[129.0,27.0],[130.7,27.0],[130.7,28.8],[129.0,28.8],[129.0,27.0]]]] }
    }
  ]
};
