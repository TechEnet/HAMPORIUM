// V22: Integrated editorial shop with responsive campaign photography and live catalogue.
// V21: Full-bleed sticky photography with floating live catalogue; hero retained.
// V20: Seamless fashion-house editorial storefront, bold typography, full-width photography.
// V19: Restore the original cream, espresso, champagne gold and brand orange palette below the hero.
// V18: New editorial storefront below the unchanged V17 hero.
// V17: V12 exact vector artwork, one-letter-at-a-time handwriting reveal on first section view.
// V16: Correct asset import paths for frontend/src/pages/hamper-one/HamperOne.jsx (nested page).
// V15: Shift the hero logo left, expand desktop/tablet artwork by 20%, keep phones uncropped.
// V14: Clean logo-only hero, no image toggles; auto-changing backgrounds and bottom scroll arrow.
// V13: Hamper One hero always fills viewport; no bottom gap on desktop, safe natural growth on mobile.
// V12: smooth mathematically curved SVG wordmark + fixed responsive sizing; 3.5s auto-carousel and 280ms transition retained.
// Logo SVG is faithfully traced from the supplied Hamper One lettering screenshot: no JPEG halo or runtime Canvas processing.
import { useEffect, useId, useRef, useState } from "react";
import api from "../../api/api.js";
import ProductCard from "../../components/ProductCard.jsx";
import { Link } from "react-router-dom";
// High-quality external hero assets: Vite serves and caches these independently of JSX.
import heroExecutive1920 from "../../assets/images/hamperone-hero-executive-desktop_1920.webp";
import heroExecutive8K from "../../assets/images/hamperone-hero-executive-desktop_8k.webp";
import heroExecutive4K from "../../assets/images/hamperone-hero-executive-desktop_4k.webp";
import heroExecutiveMobile900 from "../../assets/images/hamperone-hero-executive-mobile_900.webp";
import heroExecutiveMobile1560 from "../../assets/images/hamperone-hero-executive-mobile_1560.webp";
import heroSignature1920 from "../../assets/images/hamperone-hero-signature-desktop_1920.webp";
import heroSignature8K from "../../assets/images/hamperone-hero-signature-desktop_8k.webp";
import heroSignature4K from "../../assets/images/hamperone-hero-signature-desktop_4k.webp";
import heroSignatureMobile900 from "../../assets/images/hamperone-hero-signature-mobile_900.webp";
import heroSignatureMobile1560 from "../../assets/images/hamperone-hero-signature-mobile_1560.webp";
import heroCelebration1920 from "../../assets/images/hamperone-hero-celebration-desktop_1920.webp";
import heroCelebration8K from "../../assets/images/hamperone-hero-celebration-desktop_8k.webp";
import heroCelebration4K from "../../assets/images/hamperone-hero-celebration-desktop_4k.webp";
import heroCelebrationMobile900 from "../../assets/images/hamperone-hero-celebration-mobile_900.webp";
import heroCelebrationMobile1560 from "../../assets/images/hamperone-hero-celebration-mobile_1560.webp";
// Optimized editorial photographs already present in frontend/src/assets/images.
// No external URL, no base64 payload in JavaScript, no additional assets needed.




/**
 * HAMPORIUM / HAMPER ONE — V6 reference-style clean cinematic hero &amp; 3-image slider.
 * - Requires supplied hamperOne_logo_ultraclean.svg and existing responsive WebP hero assets.
 * - Collection/editorial photographs remain in-code; hero assets are external responsive WebPs.
 * - Premium product list uses the existing public catalogue and Product Details/cart flow.
 * - Existing website header handles navigation; no duplicate navbar.
 */

// V17: The same Ultra Clear V12 path, drawn directly as an inline SVG. No JPEG,
// Canvas or rasterization: its original cubic curves remain razor sharp.
// A single alpha mask reveals one letter at a time without altering the typeface.
const HAMPER_ONE_ULTRA_CLEAR_PATH = "M477 330.04 C477 330.04 474.19 330.48 473 330.12 C471.81 329.77 469.98 328.52 469 327.38 C468.02 326.24 441.41 269.03 440.72 268 C440.02 266.97 439.14 265.54 438 265.04 C436.86 264.54 300.32 264.16 299 264.71 C297.68 265.26 296.58 266.83 295.75 268 C294.93 269.17 267.9 326.95 266.94 328 C265.98 329.05 264.41 330.15 263 330.34 C261.59 330.52 258.22 329 258.22 329 C258.22 329 258.4 326.2 258.75 325 C259.11 323.8 360.91 108.27 361.75 107 C362.59 105.73 363.65 104.03 365 103.34 C366.35 102.64 369.87 102.38 371 102.69 C372.13 103.01 373.27 104.08 374.01 105 C374.74 105.92 478.75 328 478.75 328 C478.75 328 477 330.04 477 330.04 Z M238 329.53 C238 329.53 233 329.66 233 329.66 C233 329.66 230.95 327.3 230.56 326 C230.16 324.7 230.67 225.96 230.44 225 C230.21 224.04 229 222.15 229 222.15 C229 222.15 226.25 221.6 225 221.5 C223.75 221.4 74 222.15 74 222.15 C74 222.15 72.75 224.74 72.51 226 C72.28 227.26 72.99 325.64 72.42 327 C71.84 328.36 69 330.32 69 330.32 C69 330.32 64.73 329 64.73 329 C64.73 329 63.69 325.58 63.5 324 C63.31 322.42 63.27 112.86 63.5 111 C63.73 109.14 65 105.15 65 105.15 C65 105.15 70 104.6 70 104.6 C70 104.6 71.99 106.03 72.4 107 C72.8 107.97 72.32 206.92 72.55 208 C72.78 209.08 74 211.27 74 211.27 C74 211.27 77.42 212.31 79 212.5 C80.58 212.69 228 211.96 228 211.96 C228 211.96 230.09 208.67 230.49 207 C230.89 205.33 230.2 107.97 230.6 107 C231.01 106.03 233 104.6 233 104.6 C233 104.6 239 105.54 239 105.54 C239 105.54 240.52 320.89 240.19 323 C239.85 325.11 238 329.53 238 329.53 Z M707.6 329 C707.6 329 702 330.06 702 330.06 C702 330.06 699.92 327.42 699.52 326 C699.12 324.58 699.89 132.67 699.49 131 C699.09 129.33 697 126.04 697 126.04 C697 126.04 693.95 127.88 692.84 129 C691.73 130.12 609.61 249.26 608.16 251 C606.71 252.74 603 256.2 603 256.2 C603 256.2 599.24 253.51 597.84 252 C596.44 250.49 512.82 129.7 512 128.79 C511.18 127.87 509 126.19 509 126.19 C509 126.19 507 126.9 507 126.9 C507 126.9 506.88 324.58 506.48 326 C506.08 327.42 504 330.06 504 330.06 C504 330.06 497.73 329 497.73 329 C497.73 329 496.69 325.58 496.5 324 C496.31 322.42 496.27 112.86 496.5 111 C496.73 109.14 498 105.15 498 105.15 C498 105.15 503.21 104.05 505 104.71 C506.79 105.37 508.17 107.55 509.41 109 C510.64 110.45 599.21 238.44 600 239.2 C600.79 239.96 603 241.09 603 241.09 C603 241.09 605.21 239.96 606 239.2 C606.79 238.44 695.92 108.92 697 107.79 C698.08 106.65 701 104.69 701 104.69 C701 104.69 707.85 106 707.85 106 C707.85 106 707.6 329 707.6 329 Z M747 329.53 C747 329.53 745.74 326.46 745.5 325 C745.27 323.54 746.15 106 746.15 106 C746.15 106 749.44 104.73 751 104.5 C752.56 104.28 839.62 105.15 844 105.55 C848.38 105.94 853.78 106.65 858 107.9 C862.22 109.16 877.69 115.51 883 118.85 C888.31 122.18 895.36 128.42 898.36 132 C901.36 135.58 904.24 141.13 906 145 C907.76 148.87 909.5 153.84 910.34 158 C911.18 162.16 911.47 168.34 911.48 173 C911.49 177.66 911.19 184.81 910.31 189 C909.43 193.19 907.55 198.15 905.68 202 C903.81 205.85 900.65 210.81 898.13 214 C895.62 217.19 892.15 220.83 889 223.39 C885.85 225.95 879.59 229.95 875 232.25 C870.41 234.55 861.56 237.78 857 239.13 C852.44 240.48 846.73 241.84 842 242.35 C837.27 242.85 771.75 242.21 768 242.51 C764.25 242.81 756 244.39 756 244.39 C756 244.39 754.74 247.52 754.51 249 C754.28 250.48 754.81 325.86 754.42 327 C754.02 328.14 752 330.06 752 330.06 C752 330.06 747 329.53 747 329.53 Z M1090 329.27 C1090 329.27 1086.58 330.31 1085 330.5 C1083.42 330.69 938.61 330.73 937 330.5 C935.39 330.26 931.97 329 931.97 329 C931.97 329 930.73 324.9 930.5 323 C930.27 321.1 930.27 112.86 930.5 111 C930.73 109.14 932 105.15 932 105.15 C932 105.15 1082.44 104.27 1084 104.5 C1085.56 104.73 1088.85 106 1088.85 106 C1088.85 106 1089.2 111 1089.2 111 C1089.2 111 1087.16 112.92 1086 113.29 C1084.84 113.65 956.74 112.14 953 112.52 C949.26 112.9 941.15 115 941.15 115 C941.15 115 940.27 205.44 940.5 207 C940.73 208.56 942 211.85 942 211.85 C942 211.85 1073 213.11 1073 213.11 C1073 213.11 1075.29 217 1075.29 217 C1075.29 217 1074 220.59 1074 220.59 C1074 220.59 1071.96 221.34 1071 221.48 C1070.04 221.62 941.8 222 941.8 222 C941.8 222 940.7 224.71 940.5 226 C940.3 227.29 941 320.2 941 320.2 C941 320.2 943.01 321.28 944 321.48 C944.99 321.68 1086.8 321.16 1088 321.56 C1089.2 321.96 1091.28 324 1091.28 324 C1091.28 324 1090 329.27 1090 329.27 Z M1289.34 330 C1289.34 330 1284.33 330.68 1283 330.34 C1281.67 330 1280.27 328.92 1279.25 328 C1278.23 327.08 1209.6 236.99 1208 235.8 C1206.4 234.61 1203.96 233.86 1202 233.5 C1200.04 233.14 1130.26 233.28 1129 233.51 C1127.74 233.75 1125.15 235 1125.15 235 C1125.15 235 1125 325.64 1124.42 327 C1123.84 328.36 1121 330.32 1121 330.32 C1121 330.32 1116 328.77 1116 328.77 C1116 328.77 1114.73 323.44 1114.5 321 C1114.27 318.56 1114.27 111.56 1114.5 110 C1114.74 108.44 1116 105.15 1116 105.15 C1116 105.15 1209.81 104 1217 104.5 C1224.19 105.01 1234.52 106.42 1240 107.9 C1245.48 109.39 1253.42 112.93 1257 114.75 C1260.58 116.57 1265.24 119.39 1268 121.61 C1270.76 123.83 1273.84 126.97 1276 129.78 C1278.16 132.6 1282.99 140.26 1285.01 145 C1287.02 149.74 1288.97 157.31 1289.45 161 C1289.94 164.69 1289.89 169.32 1289.35 173 C1288.81 176.68 1284.72 191.74 1282.69 196 C1280.66 200.26 1277.25 205.07 1274 208.49 C1270.75 211.92 1264.06 217.14 1259 220.15 C1253.94 223.17 1246.72 226.31 1241 228.1 C1235.28 229.88 1223.03 231.04 1222 231.71 C1220.97 232.39 1219.75 235 1219.75 235 C1219.75 235 1290.16 328 1290.16 328 C1290.16 328 1289.34 330 1289.34 330 Z M1964.45 238 C1964.22 239.08 1963 241.27 1963 241.27 C1963 241.27 1960.28 242.3 1959 242.49 C1957.72 242.68 1822.29 242.3 1821 242.5 C1819.71 242.71 1817 243.8 1817 243.8 C1817 243.8 1817.16 248.86 1817.86 251 C1818.56 253.14 1822.4 260.12 1824.61 263 C1826.82 265.88 1830.03 269.07 1833 271.16 C1835.97 273.24 1843.3 276.56 1846 277.49 C1848.7 278.43 1852.16 279.14 1855 279.45 C1857.84 279.76 1867.24 279.83 1871 279.5 C1874.76 279.17 1879.4 278.52 1883 277.36 C1886.6 276.2 1893.59 272.83 1898 270.15 C1902.41 267.48 1913 258.91 1913 258.91 C1913 258.91 1952.88 291 1952.88 291 C1952.88 291 1953.23 293.11 1952.95 294 C1952.68 294.89 1950.4 297.9 1949 299.45 C1947.6 300.99 1936.08 312.54 1929.19 317 C1922.31 321.46 1904.92 328.91 1898 331.1 C1891.08 333.28 1882.22 334.77 1875 335.45 C1867.78 336.14 1850.42 335.67 1847 335.49 C1843.58 335.32 1839.37 334.96 1836 334.35 C1832.63 333.73 1822.06 331.18 1816 329.11 C1809.94 327.03 1799.99 322.96 1795 320.15 C1790.01 317.34 1784.36 313.09 1780 309.39 C1775.64 305.69 1770.28 300.58 1766.61 296 C1762.93 291.42 1754.51 276.67 1754 276.2 C1753.49 275.73 1752 275.19 1752 275.19 C1752 275.19 1750.78 277.05 1750.54 278 C1750.31 278.95 1750.72 324.62 1750.49 326 C1750.25 327.38 1749 330.27 1749 330.27 C1749 330.27 1746.28 331.3 1745 331.49 C1743.72 331.68 1680.3 331.58 1679 331.35 C1677.7 331.12 1675.75 330.58 1675 329.91 C1674.25 329.24 1673.79 327.98 1673.56 327 C1673.33 326.02 1673.7 212.43 1673.49 209 C1673.28 205.57 1673.12 201.29 1672.13 198 C1671.13 194.71 1667.24 186.5 1665 183.78 C1662.76 181.06 1659.17 178.39 1656 176.85 C1652.83 175.3 1646.42 173.8 1643 173.55 C1639.58 173.29 1635.29 173.76 1632 174.65 C1628.71 175.54 1624.79 177.25 1622 179.2 C1619.21 181.14 1615.7 185.03 1614.26 187 C1612.82 188.97 1611.48 191.71 1610.64 194 C1609.8 196.29 1608.12 202.89 1607.65 207 C1607.18 211.11 1607.72 325.74 1607.49 327 C1607.25 328.26 1606 330.85 1606 330.85 C1606 330.85 1539.72 331.72 1538 331.49 C1536.28 331.27 1532.61 330 1532.61 330 C1532.61 330 1531.89 273.17 1531.48 272 C1531.06 270.83 1529 268.83 1529 268.83 C1529 268.83 1519.71 283.42 1516 288.22 C1512.29 293.02 1506.2 299.73 1503 302.85 C1499.8 305.97 1495.6 309.51 1492 312.16 C1488.4 314.8 1482.56 318.67 1478 321.04 C1473.44 323.41 1458.83 329.5 1453.99 331 C1449.15 332.5 1443.03 333.74 1438 334.35 C1432.97 334.95 1412.16 336.04 1404 335.49 C1395.84 334.94 1385.87 333.32 1378 331.1 C1370.13 328.88 1358.27 323.82 1353 321.04 C1347.73 318.26 1341.68 314.08 1337 310.39 C1332.32 306.7 1326.15 301.25 1322 296.45 C1317.85 291.64 1311.1 281.7 1308 276.07 C1304.9 270.44 1301.61 262.44 1299.82 257 C1298.04 251.56 1296.44 244.67 1295.65 239 C1294.87 233.33 1294.15 221.89 1294.51 215 C1294.87 208.11 1296.21 199.4 1297.87 193 C1299.53 186.6 1303.02 177.85 1305.29 173 C1307.55 168.15 1310.82 162.42 1313.84 158 C1316.86 153.58 1323.88 144.84 1327.66 141 C1331.45 137.16 1336.61 132.97 1341 129.84 C1345.39 126.71 1353.08 121.69 1359 118.96 C1364.92 116.23 1388.12 108.62 1393 107.65 C1397.88 106.68 1404.03 106.59 1409 106.5 C1413.97 106.41 1430.53 105.97 1440 107.65 C1449.47 109.34 1466.14 115.67 1471 117.75 C1475.86 119.83 1481.56 122.98 1486 125.85 C1490.44 128.71 1496.23 133.21 1500 136.52 C1503.77 139.83 1508.18 144.15 1511.39 148 C1514.61 151.85 1529 173.17 1529 173.17 C1529 173.17 1531.07 171.18 1531.48 170 C1531.88 168.82 1531.12 116.24 1531.52 115 C1531.93 113.76 1534 111.6 1534 111.6 C1534 111.6 1605 111.71 1605 111.71 C1605 111.71 1607.04 113.8 1607.44 115 C1607.85 116.2 1607.61 137 1607.61 137 C1607.61 137 1610 139.07 1610 139.07 C1610 139.07 1627.83 122.31 1633 118.84 C1638.17 115.37 1646.21 111.55 1651 109.89 C1655.79 108.23 1661.95 106.94 1667 106.55 C1672.05 106.15 1687.85 106.64 1694 107.9 C1700.15 109.17 1707.48 111.96 1713 114.96 C1718.52 117.95 1726.66 124.19 1730 127.57 C1733.34 130.95 1736.67 135.85 1738.98 140 C1741.3 144.15 1743.68 150.45 1745.18 155 C1746.67 159.55 1748.89 170 1748.89 170 C1748.89 170 1751 171.06 1751 171.06 C1751 171.06 1768.69 144.35 1772 140.56 C1775.31 136.76 1780.04 132.72 1784 129.61 C1787.96 126.5 1794.01 122.08 1799 119.53 C1803.99 116.98 1821.26 109.59 1831 107.66 C1840.74 105.73 1858.33 106.38 1863 106.51 C1867.67 106.64 1873.44 106.87 1878 107.87 C1882.56 108.88 1902.94 115.82 1909 118.96 C1915.06 122.1 1922.86 127.96 1927 131.61 C1931.14 135.26 1935.72 140.34 1939 144.78 C1942.28 149.23 1949.64 161.17 1952.71 168 C1955.79 174.83 1958.44 183.7 1960.13 191 C1961.82 198.3 1964.08 215.74 1964.45 221 C1964.83 226.26 1964.68 236.92 1964.45 238 Z M1274.68 191 C1275.95 188.02 1278.92 178.3 1279.49 174 C1280.06 169.7 1280.01 164.29 1279.35 160 C1278.69 155.71 1277.01 150.11 1275.09 146 C1273.18 141.89 1270.14 136.93 1267 133.57 C1263.86 130.21 1257.13 125.05 1252 122.31 C1246.87 119.57 1239.09 117.02 1233 115.64 C1226.91 114.27 1213.03 113.01 1204 112.55 C1194.97 112.08 1132.97 112.42 1131 112.81 C1129.03 113.21 1125 115.28 1125 115.28 C1125 115.28 1124.12 218.33 1124.51 220 C1124.9 221.67 1127 224.96 1127 224.96 C1127 224.96 1194.01 226.13 1204 225.49 C1213.99 224.85 1231.81 222.22 1236 221.13 C1240.19 220.04 1245.14 218 1249 216.04 C1252.86 214.08 1258.13 210.69 1261 208.39 C1263.87 206.09 1267.41 202.56 1269.39 200 C1271.37 197.44 1273.41 193.98 1274.68 191 Z M891.16 208 C893.17 205.42 895.29 201.96 896.69 199 C898.09 196.04 899.38 192.19 900.13 189 C900.88 185.81 902.37 176.38 902.34 172 C902.31 167.62 901.24 161.53 900.34 158 C899.44 154.47 897.88 150.25 896.25 147 C894.61 143.75 892.11 139.83 889.73 137 C887.35 134.17 884.02 130.98 881 128.84 C877.98 126.7 865.96 120 860 117.9 C854.04 115.8 846.29 114.55 840 113.91 C833.71 113.28 761.39 113.27 760 113.5 C758.61 113.73 755.71 115 755.71 115 C755.71 115 754.7 118.42 754.51 120 C754.32 121.58 754.12 224.77 754.51 227 C754.9 229.23 757 233.86 757 233.86 C757 233.86 822.08 234.8 828 234.49 C833.92 234.18 841.22 233.66 847 232.35 C852.78 231.04 868.69 225.31 872 223.72 C875.31 222.13 879.15 219.7 882 217.39 C884.85 215.08 889.15 210.58 891.16 208 Z M432 255.08 C432 255.08 432.41 250.84 432 249 C431.59 247.16 370.03 118 370.03 118 C370.03 118 367 117.19 367 117.19 C367 117.19 305.53 246.2 304.96 248 C304.38 249.8 303.89 254 303.89 254 C303.89 254 306.66 255.26 308 255.5 C309.34 255.73 432 255.08 432 255.08 Z M1892.39 200 C1892.39 200 1890.17 190.1 1888.25 186 C1886.33 181.9 1881.9 175.02 1879 172.15 C1876.1 169.27 1871.79 166.42 1868 164.9 C1864.21 163.37 1859.04 162.7 1855 162.5 C1850.96 162.3 1845.5 162.6 1842 163.61 C1838.5 164.62 1834.41 166.74 1831.56 169 C1828.7 171.26 1823.73 176.76 1821.28 181 C1818.83 185.24 1814.48 198.93 1814.53 200 C1814.58 201.07 1816 203.12 1816 203.12 C1816 203.12 1887.62 204.02 1889 203.44 C1890.38 202.87 1892.39 200 1892.39 200 Z M1426 271.13 C1429.21 270.62 1433.06 269.38 1436 268 C1438.94 266.62 1442.46 264.31 1445 262.16 C1447.54 260.01 1453.49 254.37 1456.14 250 C1458.78 245.63 1462.42 235.5 1463.35 230 C1464.27 224.5 1464.15 217.49 1463.13 212 C1462.11 206.51 1458.08 197.06 1456.47 194 C1454.85 190.94 1451.93 187 1450 184.89 C1448.07 182.77 1445.41 180.4 1443 178.87 C1440.59 177.33 1430.31 172.54 1427 171.65 C1423.69 170.77 1419.43 170.55 1416 170.56 C1412.57 170.56 1406.9 170.77 1403 171.87 C1399.1 172.97 1391.34 176.22 1387 179.61 C1382.66 183 1376.25 191.98 1374.96 194 C1373.67 196.02 1372.45 198.73 1371.69 201 C1370.92 203.27 1369 210.57 1368.65 215 C1368.3 219.43 1368.53 227.8 1369.66 233 C1370.78 238.2 1374.16 245.95 1375.86 249 C1377.57 252.05 1380.62 255.85 1382.66 258 C1384.71 260.15 1387.47 262.59 1390 264.13 C1392.53 265.68 1401.38 270.24 1407 271.35 C1412.62 272.46 1422.79 271.64 1426 271.13 Z M1880.23 379 C1880.23 379 1883.15 371.97 1884.85 369 C1886.54 366.03 1902 344.17 1902 344.17 C1902 344.17 1919 351.05 1919 351.05 C1919 351.05 1919.03 353.9 1918.46 355 C1917.9 356.1 1895.2 377.94 1893.18 379 C1891.17 380.06 1887.85 380.54 1886 380.5 C1884.15 380.46 1880.23 379 1880.23 379 Z M1549 369.56 C1549 369.56 1529 369.85 1529 369.85 C1529 369.85 1527.72 367.26 1527.51 366 C1527.3 364.74 1528.15 351 1528.15 351 C1528.15 351 1530.73 349.71 1532 349.51 C1533.27 349.32 1549 350.61 1549 350.61 C1549 350.61 1550.31 354.28 1550.44 356 C1550.58 357.72 1549 369.56 1549 369.56 Z M1294 583.86 C1294 583.86 1292.54 581.28 1292.27 580 C1291.99 578.72 1292.88 405 1292.88 405 C1292.88 405 1297.06 403.73 1299 403.5 C1300.94 403.27 1307.13 403.35 1308 403.58 C1308.87 403.82 1310.53 405 1310.53 405 C1310.53 405 1311.38 425.33 1311.63 426 C1311.87 426.67 1313 427.85 1313 427.85 C1313 427.85 1329.75 411.51 1336 407.85 C1342.25 404.18 1352.79 400.72 1358 399.92 C1363.21 399.13 1369.82 399.67 1375 400.64 C1380.18 401.62 1390.91 405.21 1396 407.85 C1401.09 410.48 1408.05 415.84 1411 418.66 C1413.95 421.49 1416.91 425.59 1419.16 429 C1421.41 432.41 1424.08 437.09 1425.71 441 C1427.33 444.91 1429.26 451.72 1430.13 456 C1431 460.28 1431.67 465.63 1431.74 470 C1431.82 474.37 1431.34 481.81 1430.34 487 C1429.34 492.19 1426.33 501.09 1425.14 504 C1423.95 506.91 1422.22 510.39 1420.47 513 C1418.71 515.61 1411.18 524.48 1408.49 527 C1405.81 529.52 1402.14 532.23 1399 534.15 C1395.86 536.08 1390.2 539.05 1386 540.49 C1381.8 541.93 1376.41 543.01 1372 543.45 C1367.59 543.9 1361.6 544.03 1357 543.35 C1352.4 542.67 1343.01 539.87 1339 538.04 C1334.99 536.21 1330.48 533.1 1327 530.39 C1323.52 527.68 1313 517.18 1313 517.18 C1313 517.18 1311.77 519.04 1311.54 520 C1311.3 520.96 1311.06 582 1311.06 582 C1311.06 582 1309.15 584.04 1308 584.42 C1306.85 584.79 1294 583.86 1294 583.86 Z M1446 540.29 C1446 540.29 1444.84 538.8 1444.6 538 C1444.36 537.2 1443.8 520.06 1443.7 512 C1443.61 503.94 1444.88 405 1444.88 405 C1444.88 405 1449.06 403.73 1451 403.5 C1452.94 403.27 1460.04 403.33 1461 403.56 C1461.96 403.79 1463.85 405 1463.85 405 C1463.85 405 1464.32 431.1 1464.56 432 C1464.8 432.9 1466 434.65 1466 434.65 C1466 434.65 1472.83 424.87 1476.52 421 C1480.2 417.13 1487.43 410.53 1492 407.85 C1496.57 405.16 1504.35 402.64 1508 401.87 C1511.65 401.1 1520 401.15 1520 401.15 C1520 401.15 1521.31 403.73 1521.49 405 C1521.67 406.27 1520.27 420 1520.27 420 C1520.27 420 1503.25 423.71 1500 424.89 C1496.75 426.08 1492.87 427.91 1490 429.85 C1487.13 431.78 1480.07 438.18 1478 440.56 C1475.93 442.93 1473.84 446.24 1472.31 449 C1470.79 451.76 1468.99 455.79 1467.9 459 C1466.82 462.21 1465.08 468.57 1464.55 473 C1464.01 477.43 1464.64 535.51 1464.12 537 C1463.61 538.49 1461 541.01 1461 541.01 C1461 541.01 1446 540.29 1446 540.29 Z M1686.66 487 C1686 482.51 1686 462.48 1686.66 458 C1687.32 453.52 1689.19 448.21 1690.86 444 C1692.53 439.79 1696.02 432.96 1697.84 430 C1699.66 427.04 1702.16 423.55 1704.52 421 C1706.87 418.45 1712.06 413.63 1715.96 411 C1719.87 408.37 1725.51 405.5 1730 403.89 C1734.49 402.29 1740.26 401.05 1745 400.55 C1749.74 400.04 1756.89 400.17 1761 400.65 C1765.11 401.14 1771.09 402.68 1774 403.68 C1776.91 404.68 1780.35 406.29 1783 407.85 C1785.65 409.4 1790.14 412.38 1792.86 415 C1795.59 417.62 1804.99 429.52 1807.04 433 C1809.09 436.48 1810.82 441.17 1812.1 445 C1813.38 448.83 1817 464.55 1817 464.55 C1817 464.55 1818.63 462.91 1819.08 462 C1819.54 461.09 1821.23 450.82 1822.9 446 C1824.58 441.18 1827.59 434.7 1829.86 431 C1832.13 427.3 1835.83 422.85 1838.52 420 C1841.21 417.15 1844.77 413.85 1848 411.64 C1851.23 409.43 1858.76 405.51 1862.73 404 C1866.7 402.49 1871.79 401.18 1876 400.64 C1880.21 400.11 1888.58 400.07 1893 400.55 C1897.42 401.02 1902.83 402.14 1907 403.68 C1911.17 405.22 1918.51 409.17 1922 411.64 C1925.49 414.12 1929.48 417.66 1932.16 421 C1934.83 424.34 1940.69 434.07 1943.14 440 C1945.59 445.93 1947.72 455.4 1948.45 460 C1949.19 464.6 1949.85 473.61 1949.33 475 C1948.82 476.39 1947.36 477.84 1946 478.42 C1944.64 478.99 1845.26 478.28 1844 478.51 C1842.74 478.75 1840.15 480 1840.15 480 C1840.15 480 1839.27 486.97 1839.9 490 C1840.54 493.03 1845.83 503.89 1847.87 507 C1849.9 510.11 1852.95 513.6 1855.8 516 C1858.64 518.4 1864.88 522.43 1869 524.14 C1873.12 525.84 1878.55 527.09 1883 527.45 C1887.45 527.82 1897.48 527.09 1902 526.13 C1906.52 525.17 1911.9 523.17 1916 521.04 C1920.1 518.91 1932 509.87 1932 509.87 C1932 509.87 1934.89 510.84 1936 511.61 C1937.11 512.39 1942.11 518 1942.11 518 C1942.11 518 1941.28 521.65 1940.33 523 C1939.39 524.35 1932.06 530.52 1928 533.14 C1923.94 535.75 1918.5 538.41 1914 540.01 C1909.5 541.6 1903.75 543.03 1899 543.45 C1894.25 543.88 1874.86 542.87 1871 542.13 C1867.14 541.4 1862.57 539.68 1859 538.04 C1855.43 536.4 1849.64 533.33 1846 530.39 C1842.36 527.46 1832.85 517.27 1829.98 513 C1827.11 508.73 1824.57 502.86 1822.9 498 C1821.24 493.14 1819.58 482.03 1819.12 481 C1818.66 479.97 1817 478.05 1817 478.05 C1817 478.05 1713.92 478.11 1712 478.51 C1710.08 478.91 1706.17 481 1706.17 481 C1706.17 481 1706.76 489.42 1707.9 493 C1709.05 496.58 1713.95 505.49 1715.64 508 C1717.33 510.51 1719.7 513.43 1722 515.39 C1724.3 517.36 1731.88 522.37 1736 524.09 C1740.12 525.81 1745.55 527.06 1750 527.45 C1754.45 527.84 1762.65 527.52 1768 526.36 C1773.35 525.19 1779.64 522.57 1784.48 520 C1789.31 517.43 1799 509.87 1799 509.87 C1799 509.87 1801.88 510.86 1803 511.61 C1804.12 512.37 1809.53 518 1809.53 518 C1809.53 518 1807.8 522.38 1806.48 524 C1805.17 525.62 1798.84 530.71 1795 533.15 C1791.16 535.6 1785.49 538.52 1781 540.11 C1776.51 541.7 1769.38 542.97 1766 543.45 C1762.62 543.94 1758.42 544.28 1755 544.19 C1751.58 544.09 1741.83 543 1738 542.13 C1734.17 541.25 1729.24 539.48 1726 538.04 C1722.76 536.6 1718.9 534.52 1716 532.48 C1713.1 530.44 1707.93 525.96 1705 522.85 C1702.07 519.75 1698.59 515.23 1696.53 512 C1694.47 508.77 1692.33 504.55 1690.9 501 C1689.46 497.45 1687.32 491.49 1686.66 487 Z M1543 541.45 C1541.8 541.64 1531 540.53 1531 540.53 C1531 540.53 1528.94 534.72 1528.56 532 C1528.18 529.28 1528.52 412.89 1528.7 411 C1528.88 409.11 1529.87 405 1529.87 405 C1529.87 405 1531.95 403.74 1533 403.52 C1534.05 403.3 1546 403.8 1546 403.8 C1546 403.8 1548.06 406.55 1548.45 408 C1548.85 409.45 1548.74 533.38 1548.45 535 C1548.17 536.62 1546.65 540 1546.65 540 C1546.65 540 1544.2 541.27 1543 541.45 Z M1634 541.15 C1634 541.15 1621.31 541.83 1620 541.44 C1618.69 541.06 1617.21 540.05 1616.33 539 C1615.46 537.95 1559.42 407.97 1559.33 407 C1559.23 406.03 1560 403.92 1560 403.92 C1560 403.92 1574.59 403.18 1576 403.55 C1577.41 403.93 1579.07 404.89 1580.01 406 C1580.95 407.11 1620.98 508.24 1621.99 510 C1623 511.76 1626 515.19 1626 515.19 C1626 515.19 1627.93 514.63 1628.53 514 C1629.13 513.37 1672.05 407.11 1672.99 406 C1673.94 404.89 1675.6 403.95 1677 403.55 C1678.4 403.16 1689.01 403.29 1690 403.53 C1690.99 403.76 1692.92 405 1692.92 405 C1692.92 405 1687.46 420.26 1684.71 427 C1681.96 433.74 1634 541.15 1634 541.15 Z M1796.29 461 C1796.35 460.03 1791.93 443.75 1790.14 440 C1788.34 436.25 1785.31 431.96 1782.48 429 C1779.65 426.04 1775.47 422.82 1772 420.96 C1768.53 419.11 1761.83 417.22 1760 416.86 C1758.17 416.5 1755.86 416.45 1754 416.5 C1752.14 416.55 1742 416.75 1737 418.53 C1732 420.32 1725.92 424.41 1722 428.07 C1718.08 431.73 1714.19 437.22 1711.75 442 C1709.32 446.78 1705.62 459.95 1705.72 461 C1705.81 462.05 1707.29 464 1707.29 464 C1707.29 464 1791.05 464.59 1792 464.49 C1792.95 464.39 1795 463.85 1795 463.85 C1795 463.85 1796.22 461.97 1796.29 461 Z M1929.43 461 C1929.53 460.02 1927.12 449.74 1925.14 445 C1923.17 440.26 1919.34 433.41 1916.39 430 C1913.44 426.59 1908.74 423 1905 420.96 C1901.26 418.92 1896.22 417.1 1892 416.55 C1887.78 415.99 1876.48 416.57 1872 417.86 C1867.52 419.15 1860.46 423.9 1858.78 425 C1857.09 426.1 1855.07 427.56 1853.66 429 C1852.26 430.44 1848.71 434.95 1847 437.96 C1845.29 440.97 1839.92 453.86 1839.55 456 C1839.17 458.14 1839.88 463 1839.88 463 C1839.88 463 1841.95 464.25 1843 464.48 C1844.05 464.71 1928 463.85 1928 463.85 C1928 463.85 1929.33 461.98 1929.43 461 Z M1369 526.35 C1371.85 525.99 1375.3 525.09 1378 524.11 C1380.7 523.12 1385.09 521.04 1388 519.18 C1390.91 517.31 1394.84 514.06 1397 511.85 C1399.16 509.65 1401.63 506.7 1403.14 504 C1404.64 501.3 1410.25 488.1 1411.35 482 C1412.45 475.9 1412.42 468.11 1411.35 462 C1410.27 455.89 1406.76 446.12 1403.72 441 C1400.68 435.88 1393.77 428.85 1391 426.61 C1388.23 424.38 1383.98 422.28 1381 420.99 C1378.02 419.71 1374.21 418.37 1371 417.86 C1367.79 417.35 1358.86 416.87 1354 417.65 C1349.14 418.44 1342.35 421.17 1339 422.85 C1335.65 424.52 1331.44 427.56 1329 429.61 C1326.56 431.66 1323.64 434.37 1321.84 437 C1320.04 439.63 1313.6 453.99 1312.61 457 C1311.62 460.01 1310.85 463.85 1310.55 467 C1310.24 470.15 1310.17 474.62 1310.65 478 C1311.14 481.38 1313.26 490.76 1315.75 496 C1318.25 501.24 1323.24 508.98 1328 513.39 C1332.76 517.8 1343.05 522.9 1346 524.1 C1348.95 525.29 1352.83 526.1 1356 526.45 C1359.17 526.81 1366.15 526.71 1369 526.35 Z";
const HAMPER_ONE_LETTER_WINDOWS = [
  // Row one: H A M P E R o n e
  [0, 0, 190, 249],
  [190, 0, 240, 249],
  [430, 0, 245, 249],
  [675, 0, 190, 249],
  [865, 0, 180, 249],
  [1045, 0, 190, 249],
  [1235, 0, 238, 249],
  [1473, 0, 221, 249],
  [1694, 0, 221, 249],
  // Row two: p r i v e e (includes dots and accents above letters)
  [1232, 249, 149, 247],
  [1381, 249, 87, 247],
  [1468, 249, 34, 247],
  [1502, 249, 126, 247],
  [1628, 249, 143, 247],
  [1771, 249, 144, 247],
];

function TypedHamperOneWordmark({ active }) {
  const maskId = `h1-letter-mask-${useId().replace(/:/g, "")}`;
  return (
    <svg
      className="h1-hero-wordmark h1-typed-wordmark"
      viewBox="0 0 1915 496"
      width="1915"
      height="496"
      role="img"
      aria-label="HAMPER ONE privée"
      preserveAspectRatio="xMinYMid meet"
      focusable="false"
    >
      <title>HAMPER ONE privée</title>
      <defs>
        <mask id={maskId} x="0" y="0" width="1915" height="496"
          maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
        >
          {HAMPER_ONE_LETTER_WINDOWS.map(([x, y, width, height], index) => (
            <rect
              key={index}
              x={x} y={y} width={width} height={height}
              fill="#fff"
              className={`h1-logo-letter-mask ${active ? "is-writing" : ""}`}
              style={{ animationDelay: `${230 + index * 175}ms` }}
            />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <g transform="translate(-57 -96)">
          <path d={HAMPER_ONE_ULTRA_CLEAR_PATH} fill="#F47822" fillRule="evenodd" />
        </g>
      </g>
    </svg>
  );
}

const HERO_SLIDES = [heroExecutive1920, heroSignature1920, heroCelebration1920];
const HERO_SLIDES_UHD = [heroExecutive4K, heroSignature4K, heroCelebration4K];
const HERO_SLIDES_8K = [heroExecutive8K, heroSignature8K, heroCelebration8K];
const HERO_MOBILE_SLIDES = [heroExecutiveMobile900, heroSignatureMobile900, heroCelebrationMobile900];
const HERO_MOBILE_SLIDES_HD = [heroExecutiveMobile1560, heroSignatureMobile1560, heroCelebrationMobile1560];

const EDITION_FILTERS = [
  { value: "", label: "All hampers" },
  { value: "signature", label: "Signature" },
  { value: "festive", label: "Festive" },
  { value: "executive", label: "Executive" },
  { value: "wedding", label: "Wedding" },
];

function Icon({ name, className = "h-5 w-5", strokeWidth = 1.5 }) {
  const base = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "arrow") return <svg {...base}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
  if (name === "right") return <svg {...base}><path d="M4 12h16m-6-6 6 6-6 6" /></svg>;
  if (name === "left") return <svg {...base}><path d="M20 12H4m6 6-6-6 6-6" /></svg>;
  if (name === "down") return <svg {...base}><path d="M12 3v18m-6-6 6 6 6-6" /></svg>;
  if (name === "close") return <svg {...base}><path d="M5 5l14 14M19 5L5 19" /></svg>;
  if (name === "gift") return <svg {...base}><rect x="3" y="10" width="18" height="11" rx="1.5"/><path d="M12 10v11M3 14h18M3 10V7h18v3M12 7c-3-5-8-5-8-1 0 2 3 2 8 1Zm0 0c3-5 8-5 8-1 0 2-3 2-8 1Z" /></svg>;
  if (name === "diamond") return <svg {...base}><path d="M6.5 4h11l4 6-9.5 10L2.5 10l4-6Zm-4 6h19M9 4l-2 6 5 10 5-10-2-6" /></svg>;
  if (name === "heart") return <svg {...base}><path d="M20.8 9.1c0 4.8-8.8 10-8.8 10s-8.8-5.2-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" /></svg>;
  if (name === "feather") return <svg {...base}><path d="M20 4C7 4 4 9 4 19c8 0 14-4 16-15ZM4 19l11-10M4 19v2" /></svg>;
  if (name === "card") return <svg {...base}><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h6" /></svg>;
  if (name === "spark") return <svg {...base}><path d="m12 2 2.25 7.75L22 12l-7.75 2.25L12 22l-2.25-7.75L2 12l7.75-2.25L12 2Z" /></svg>;
  if (name === "check") return <svg {...base}><path d="m4 12 5 5L20 6" /></svg>;
  return null;
}

function scrollToSection(id) {
  if (typeof document === "undefined") return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

export default function HamperOne() {
  const [selectedEdition, setSelectedEdition] = useState("");
  const [premiumProducts, setPremiumProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [premiumRetry, setPremiumRetry] = useState(0);
  const [premiumPage, setPremiumPage] = useState(1);
  const [premiumPagination, setPremiumPagination] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [firstHeroSettled, setFirstHeroSettled] = useState(false);
  const heroReadyRef = useRef(new Set());
  const firstHeroFailedRef = useRef(false);
  const onHeroImageLoad = (index) => {
    heroReadyRef.current.add(index);
    if (index === 0) setFirstHeroSettled(true);
    else if (firstHeroFailedRef.current && !heroReadyRef.current.has(0)) {
      setHeroIndex((previous) => heroReadyRef.current.has(previous) ? previous : index);
    }
  };
  const onHeroImageError = (index) => {
    heroReadyRef.current.delete(index);
    if (index === 0) {
      firstHeroFailedRef.current = true;
      setFirstHeroSettled(true);
    }
  };
  const [wordmarkWriting, setWordmarkWriting] = useState(false);
  const heroRef = useRef(null);
  const pageRef = useRef(null);
  const revealObserverRef = useRef(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !pageRef.current) return;
    const elements = Array.from(pageRef.current.querySelectorAll("[data-h1-reveal]"));
    revealObserverRef.current = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("h1-in-view");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: .08, rootMargin: "0px 0px -5% 0px" });
    elements.forEach((element) => revealObserverRef.current.observe(element));
    return () => revealObserverRef.current?.disconnect();
  }, []);

  // V17: Run the one-time wordmark-writing sequence only when this hero
  // first enters the viewport. Scrolling away and back never restarts it.
  useEffect(() => {
    const element = heroRef.current;
    if (!element || typeof window === "undefined") return undefined;
    if (!("IntersectionObserver" in window)) {
      setWordmarkWriting(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setWordmarkWriting(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // V14: background images change automatically every 3.5s, with no manual toggles.
  // Respect OS reduced-motion; page may throttle timers in background tabs.
  useEffect(() => {
    if (!firstHeroSettled || typeof window === "undefined") return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    // Start the carousel after the primary photograph loads. Never fade to an
    // image that has not loaded yet, even on a slow connection.
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setHeroIndex((previous) => {
        for (let step = 1; step < HERO_SLIDES.length; step += 1) {
          const next = (previous + step) % HERO_SLIDES.length;
          if (heroReadyRef.current.has(next)) return next;
        }
        return previous;
      });
    }, 3500);
    return () => window.clearInterval(id);
  }, [firstHeroSettled]);

  // Live, backend-filtered premium products; do not misclassify products by price.
  // An outdated edition/page request must never replace a newer result.
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setProductsLoading(true);
      setProductsError("");
      try {
        const params = new URLSearchParams({
          productLine: "hamper-one",
          page: String(premiumPage),
          limit: "12",
        });
        if (selectedEdition) params.set("edition", selectedEdition);
        const { data } = await api.get(`/catalog/products?${params}`, {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        const rows = Array.isArray(data?.products) ? data.products : [];
        // Fail closed if an old backend ignores premium-only query parameters.
        setPremiumProducts(rows.filter((product) => {
          const tags = Array.isArray(product?.tags) ? product.tags : [];
          if (!tags.includes("hamper-one")) return false;
          if (!selectedEdition) return true;
          const reserved = tags.filter((tag) => tag.startsWith("hamper-one-edition-"));
          return selectedEdition === "signature"
            ? reserved.length === 0 || reserved.includes("hamper-one-edition-signature")
            : reserved.includes(`hamper-one-edition-${selectedEdition}`);
        }));
        setPremiumPagination(data?.pagination || null);
      } catch (error) {
        if (controller.signal.aborted) return;
        setProductsError("Premium hampers are unavailable right now. Please try again.");
        setPremiumProducts([]);
        setPremiumPagination(null);
      } finally {
        if (!controller.signal.aborted) setProductsLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [selectedEdition, premiumPage, premiumRetry]);

  const chooseEdition = (value = "") => {
    if (value === selectedEdition && premiumPage === 1) return;
    setProductsLoading(true);
    setProductsError("");
    setSelectedEdition(value);
    setPremiumPage(1);
  };
  // Wedding has no dedicated campaign asset in the supplied project; use the signature visual.
  const campaignIndex = selectedEdition === "executive" ? 0 : selectedEdition === "festive" ? 2 : 1;
  const campaignTitle = selectedEdition === "executive" ? "Executive gifting." : selectedEdition === "festive" ? "Celebrate beautifully." : selectedEdition === "wedding" ? "Wedding gifting." : "Gifting, perfected.";

  return (
    <main ref={pageRef} className="h1-root w-full overflow-hidden bg-[#f7f2eb] text-[#221911]" style={{ fontFamily: "'Manrope', 'Inter', Arial, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .h1-root{--h1-cream:#f7f2eb;--h1-ink:#17120e;--h1-gold:#c89a57;--h1-ease:cubic-bezier(.2,.78,.22,1);font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}
        .h1-root *{box-sizing:border-box}
        .h1-serif{font-family:'Cormorant Garamond',Georgia,serif}
        .h1-overline{font-size:clamp(10px,.8vw,12px);font-weight:800;letter-spacing:.24em;text-transform:uppercase}
        .h1-gold-button{position:relative;overflow:hidden;color:#fff9ee;background:linear-gradient(105deg,#8f6135,#d09a49);box-shadow:0 10px 24px rgba(144,88,28,.16);transition:transform .38s var(--h1-ease),box-shadow .38s ease,background-position .6s ease}
        .h1-gold-button:hover{transform:translateY(-2px);box-shadow:0 15px 32px rgba(144,88,28,.24)}
        .h1-text-shadow{text-shadow:0 8px 40px rgba(0,0,0,.45)}
        .h1-hero-scene{position:absolute;inset:0;display:block;width:100%;height:100%;opacity:0;transform:none;transition:opacity 280ms cubic-bezier(.2,.75,.25,1);pointer-events:none;overflow:hidden} .h1-hero-scene-image{display:block;width:100%;height:100%;object-fit:cover;object-position:center;image-rendering:auto;transform:none!important;filter:none!important}
        .h1-hero-scene.is-active{opacity:1}
        .h1-hero-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,rgba(7,6,5,.35),transparent 29%),linear-gradient(90deg,rgba(13,11,10,.12),transparent 70%)}
        .h1-hero-heading{font-family:'Cormorant Garamond','Playfair Display',Georgia,serif;font-size:clamp(76px,9.5vw,156px);font-weight:700;line-height:.79;letter-spacing:-.065em;max-width:980px;text-wrap:nowrap;text-shadow:0 10px 32px rgba(0,0,0,.22)}
        .h1-hero-heading span{display:block;color:#e6bb80;margin-top:.04em}
        /* V12: smooth cubic Bezier contours (not pixel-outline polylines). */
        .h1-root .h1-wordmark-heading{display:block;position:relative;min-width:0;width:100%;max-width:984px;height:auto;min-height:0;margin-bottom:0;font-size:0;line-height:0;overflow:visible}
        .h1-root .h1-hero-wordmark{display:block;width:100%!important;max-width:984px!important;min-width:0;height:auto!important;max-height:none!important;aspect-ratio:1915 / 496;object-fit:contain;object-position:left center;background:transparent!important;filter:none!important;box-shadow:none!important;text-shadow:none!important;image-rendering:auto!important;transform:none!important;backface-visibility:visible;}
        @media(max-width:1023px){.h1-root .h1-wordmark-heading{max-width:828px}.h1-root .h1-hero-wordmark{max-width:828px!important}}
        @media(max-width:767px){.h1-root .h1-wordmark-heading{width:min(120%,calc(100vw - 20px));max-width:calc(100vw - 20px);margin-top:24px!important}.h1-root .h1-hero-wordmark{max-width:100%!important}}
        @media(max-width:380px){.h1-root .h1-wordmark-heading{max-width:100%}}
        .h1-hero-shortline{font-family:'Manrope','Inter',sans-serif;font-weight:400;font-size:clamp(20px,2.05vw,34px);line-height:1.27;letter-spacing:-.035em}
        /* V14: one understated scroll cue; no arrow/dot controls for the images. */
        .h1-root .h1-hero-screen .h1-wordmark-heading{margin-top:0!important}
        .h1-hero-down{
          position:absolute;left:50%;bottom:clamp(22px,4.5vh,48px);
          z-index:15;display:grid;place-items:center;
          width:60px;height:60px;padding:0;
          transform:translateX(-50%);
          border:1px solid rgba(183,155,106,.72);border-radius:999px;
          color:#FAF8F4;background:rgba(22,23,21,.32);
          backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);
          box-shadow:0 7px 24px rgba(0,0,0,.18);
          cursor:pointer;touch-action:manipulation;
          transition:background-color .25s ease,border-color .25s ease,box-shadow .25s ease;
        }
        .h1-hero-down:hover{background:rgba(22,23,21,.58);border-color:#E8E1D6;box-shadow:0 9px 30px rgba(0,0,0,.28)}
        .h1-hero-down:focus-visible{outline:2px solid #FAF8F4;outline-offset:5px}
        .h1-hero-down svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;animation:h1-down-cue 1.9s ease-in-out infinite}
        @keyframes h1-down-cue{0%,100%{transform:translateY(-3px)}50%{transform:translateY(5px)}}
        @media(max-width:767px){
          .h1-hero-scene-image{object-position:center}
          .h1-hero-shade{background:linear-gradient(180deg,rgba(14,12,11,.04),rgba(14,12,11,.13) 32%,rgba(14,12,11,.46) 83%,rgba(14,12,11,.7) 100%)}
          .h1-hero-heading{font-size:clamp(66px,16.6vw,104px);line-height:.84;letter-spacing:-.056em}
          .h1-hero-shortline{font-size:clamp(20px,5.2vw,28px)}
          .h1-hero-down{width:52px;height:52px;bottom:max(24px,env(safe-area-inset-bottom,0px) + 14px)}
        }
        @media(max-width:380px){.h1-hero-heading{font-size:clamp(58px,16.3vw,70px)}}
        .h1-hero-enter{animation:h1-reveal .82s var(--h1-ease) both}
        .h1-hero-enter-2{animation:h1-reveal .86s .14s var(--h1-ease) both}
        .h1-wordmark-heading.h1-hero-enter-2{animation:none!important;opacity:1!important;transform:none!important}
        @keyframes h1-sharp-logo-enter{from{opacity:0}to{opacity:1}}

        /* V17: exact master SVG letter-wise writing. 170ms per letter,
           175ms spacing. Only mask windows animate, never the vector art. */
        .h1-root .h1-typed-wordmark{overflow:visible;display:block;isolation:isolate}
        .h1-root .h1-logo-letter-mask{
          opacity:0;transform-box:fill-box;transform-origin:0% 50%;
          transform:scaleX(0);
        }
        .h1-root .h1-logo-letter-mask.is-writing{
          animation:h1-write-single-letter 170ms cubic-bezier(.16,.78,.25,1) both;
        }
        @keyframes h1-write-single-letter{
          from{opacity:1;transform:scaleX(0)}
          to{opacity:1;transform:scaleX(1)}
        }
        @media(prefers-reduced-motion:reduce){
          .h1-root .h1-logo-letter-mask{opacity:1!important;transform:none!important;animation:none!important}
        }

        .h1-hero-enter-3{animation:h1-reveal .86s .27s var(--h1-ease) both}
        [data-h1-reveal]{opacity:1;transform:translateY(0)}
        .h1-in-view{animation:h1-reveal .8s var(--h1-ease) both;animation-delay:var(--h1-stagger,0ms)}
        .h1-popup-enter{animation:h1-popup .42s cubic-bezier(.15,.8,.2,1) both}
        .h1-popup-close:hover{transform:rotate(90deg)}
        /* CINEMATIC EDITIONS / seamless luxury lookbook, not individual cards. */
        .h1-edit-section{background:#f6f1ea;color:#251b15}
        .h1-edit-top{display:flex;align-items:end;justify-content:space-between;gap:28px;margin-bottom:28px}
        .h1-edit-kicker{display:inline-flex;align-items:center;gap:11px;font-size:10px;font-weight:800;letter-spacing:.25em;text-transform:uppercase;color:#9c754e}
        .h1-edit-kicker::before{content:"";display:block;width:30px;height:1px;background:#b5926c}
        .h1-edit-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(57px,6vw,91px);font-weight:500;line-height:.9;letter-spacing:-.045em;margin:12px 0 0}
        .h1-edit-title em{font-weight:400;color:#a98256}
        .h1-edit-folio{display:flex;align-items:center;gap:17px;padding-bottom:5px;font-size:10px;letter-spacing:.21em;font-weight:750;color:#9c886f;white-space:nowrap}
        .h1-edit-folio::before{content:"";width:65px;height:1px;background:#c9b39a}
        .h1-edit-gallery{display:flex;height:clamp(480px,43.5vw,660px);width:100%;overflow:hidden;border:1px solid rgba(127,91,57,.30);background:#1e1915;isolation:isolate}
        .h1-edit-pane{position:relative;display:block;min-width:0;min-height:0;flex:1 1 0%;padding:0;overflow:hidden;border:0;border-radius:0;background:#27221e;text-align:left;color:#fff9ef;cursor:pointer;isolation:isolate;-webkit-tap-highlight-color:transparent;transition:flex-grow .78s cubic-bezier(.2,.78,.24,1),filter .55s ease}
        .h1-edit-pane + .h1-edit-pane{border-left:1px solid rgba(250,231,202,.40)}
        .h1-edit-pane:focus-visible{outline:2px solid #e7c493;outline-offset:-6px;z-index:3}
        .h1-edit-gallery:hover .h1-edit-pane{flex-grow:.82}
        .h1-edit-gallery .h1-edit-pane:hover,.h1-edit-gallery .h1-edit-pane:focus-visible{flex-grow:1.65}
        .h1-edit-photo{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:center;transform:scale(1.06);filter:brightness(.78) saturate(.92);transition:transform 1.2s cubic-bezier(.2,.72,.22,1),filter .72s ease;pointer-events:none;user-select:none}
        .h1-edit-pane:hover .h1-edit-photo,.h1-edit-pane:focus-visible .h1-edit-photo{transform:scale(1.015);filter:brightness(.99) saturate(1)}
        .h1-edit-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(9,7,6,.31) 0%,transparent 29%,rgba(10,8,6,.08) 44%,rgba(10,7,6,.70) 100%)}
        .h1-edit-pane::after{position:absolute;left:25px;right:25px;bottom:18px;height:1px;background:rgba(249,232,207,.37);content:"";pointer-events:none;transition:background .45s ease}
        .h1-edit-pane:hover::after,.h1-edit-pane:focus-visible::after{background:rgba(249,232,207,.85)}
        .h1-edit-number{position:absolute;top:26px;left:26px;font-family:'Manrope',sans-serif;font-size:11px;font-weight:700;letter-spacing:.16em;color:#f6e3c9;text-shadow:0 2px 12px rgba(0,0,0,.22)}
        .h1-edit-copy{position:absolute;left:25px;right:25px;bottom:40px;display:flex;justify-content:space-between;align-items:end;gap:9px}
        .h1-edit-name{display:block;min-width:0;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(37px,3.5vw,58px);line-height:.96;font-weight:550;letter-spacing:-.045em;text-shadow:0 3px 17px rgba(0,0,0,.28)}
        .h1-edit-arrow{display:grid;flex:none;place-items:center;width:35px;height:35px;border:1px solid rgba(255,246,231,.70);border-radius:50%;color:#fff6e8;transform:translateX(0);transition:background .32s ease,color .32s ease,transform .32s ease}
        .h1-edit-arrow svg{width:16px;height:16px}
        .h1-edit-pane:hover .h1-edit-arrow,.h1-edit-pane:focus-visible .h1-edit-arrow{background:#f6e2c2;color:#33241a;transform:translateX(3px)}
        .h1-edit-pane[aria-pressed="true"] .h1-edit-number{color:#ffdfa9}
        @media(min-width:1550px){.h1-edit-name{font-size:61px}.h1-edit-copy{left:31px;right:31px}.h1-edit-number{left:32px}}
        @media(min-width:1024px) and (max-width:1199px){.h1-edit-name{font-size:37px}.h1-edit-copy{left:18px;right:18px}.h1-edit-number{left:19px}.h1-edit-arrow{width:29px;height:29px}}
        @media(max-width:1023px){
          .h1-edit-gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));height:clamp(570px,78vw,750px)}
          .h1-edit-pane{flex:none;transition:filter .55s ease}
          .h1-edit-pane:nth-child(3){border-left:0;border-top:1px solid rgba(250,231,202,.40)}
          .h1-edit-pane:nth-child(4){border-top:1px solid rgba(250,231,202,.40)}
          .h1-edit-gallery:hover .h1-edit-pane,.h1-edit-gallery .h1-edit-pane:hover{flex-grow:1}
          .h1-edit-name{font-size:clamp(43px,5.7vw,67px)}
        }
        @media(max-width:639px){
          .h1-edit-top{margin-bottom:20px;gap:9px}
          .h1-edit-title{font-size:clamp(54px,12vw,76px);margin-top:10px}
          .h1-edit-folio{gap:0;font-size:9px;letter-spacing:.06em;padding-bottom:4px}
          .h1-edit-folio::before{display:none}
          .h1-edit-gallery{display:grid;grid-template-columns:1fr;grid-template-rows:repeat(4,minmax(0,1fr));height:clamp(570px,166vw,730px)}
          .h1-edit-pane{border-left:0!important;border-top:1px solid rgba(250,231,202,.42);min-height:0}
          .h1-edit-pane:first-child{border-top:0}
          .h1-edit-photo{object-position:center 52%;filter:brightness(.81) saturate(.92)}
          .h1-edit-shade{background:linear-gradient(90deg,rgba(11,8,6,.56),rgba(11,8,6,.12) 75%),linear-gradient(0deg,rgba(10,8,7,.22),transparent 80%)}
          .h1-edit-number{top:15px;left:18px;font-size:9px}
          .h1-edit-copy{left:18px;right:16px;bottom:21px;align-items:center}
          .h1-edit-name{font-size:clamp(42px,9.5vw,53px)}
          .h1-edit-arrow{width:35px;height:35px}
          .h1-edit-pane::after{left:18px;right:18px;bottom:11px}
        }
        @media(max-width:365px){.h1-edit-title{font-size:50px}.h1-edit-name{font-size:40px}}
        @media(prefers-reduced-motion:reduce){.h1-edit-pane,.h1-edit-photo,.h1-edit-arrow{transition:none!important}}
        .h1-feature-mark{background:linear-gradient(135deg,#b37b36,#e0ad63);-webkit-background-clip:text;background-clip:text;color:transparent}
        .h1-step-card{position:relative;isolation:isolate;overflow:hidden;transition:transform .46s var(--h1-ease),box-shadow .46s ease,background .4s ease}
        .h1-step-card:hover{transform:translateY(-7px);background:#f1e2d1;box-shadow:0 20px 48px rgba(111,78,42,.17)}
        .h1-step-icon{transition:transform .45s ease}
        .h1-step-card:hover .h1-step-icon{transform:translateY(-4px) scale(1.08)}
        @keyframes h1-reveal{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes h1-popup{from{opacity:0;transform:translateY(24px) scale(.95)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes h1-photo-appear{from{opacity:.72}to{opacity:1}}
        /* V13: The hero fills the ENTIRE visible viewport. No 760px/95svh cap. */
        .h1-root .h1-hero-screen{
          height:100vh;
          height:100dvh;
          min-height:100vh;
          min-height:100dvh;
          max-height:none;
          margin:0;
        }
        /* Mobile and short landscape screens may grow if text/buttons need room. */
        @media(max-width:767px), (max-height:640px){
          .h1-root .h1-hero-screen{
            height:auto;
            min-height:100vh;
            min-height:100dvh;
          }
        }
        @media(max-width:767px){.h1-root{font-size:14px}.h1-hero-photo{object-position:67% center}.h1-edition-card:hover,.h1-step-card:hover{transform:none}.h1-edition-card:active,.h1-step-card:active{transform:scale(.99)}}
        .h1-hero-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(82px,9.4vw,168px);font-weight:700;line-height:.79;letter-spacing:-.065em;text-wrap:balance;text-shadow:0 5px 25px rgba(0,0,0,.42),0 24px 64px rgba(0,0,0,.22);}
        .h1-hero-subtitle{font-size:clamp(30px,3.55vw,58px);line-height:1.07;font-weight:600;letter-spacing:-.035em;}
        .h1-section-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(48px,5.8vw,100px);font-weight:700;line-height:.91;letter-spacing:-.047em;text-wrap:balance;}
        .h1-step-card img{transition:transform .75s var(--h1-ease),filter .6s ease}
        .h1-step-card:hover img{transform:scale(1.085);filter:saturate(1.08)}
        .h1-story-photo{transition:transform 1.2s var(--h1-ease),filter 1.2s ease;filter:saturate(1.08) contrast(1.03)}
        .h1-story-visual:hover .h1-story-photo{transform:scale(1.045);filter:saturate(1.12)}
        .h1-feature-item{transition:background .35s ease,transform .4s var(--h1-ease)}
        .h1-feature-item:hover{transform:translateY(-3px);background:rgba(212,162,94,.055)}
        .h1-final-photo{transition:transform 1.4s var(--h1-ease);}
        .h1-final-section:hover .h1-final-photo{transform:scale(1.035)}
        @keyframes h1-card-sheen{from{left:-95%}to{left:160%}}
        @media(max-width:1279px){.h1-hero-title{font-size:clamp(80px,10vw,128px)}}
        @media(max-width:1023px){.h1-hero-title{font-size:clamp(76px,11vw,110px)}.h1-section-title{font-size:clamp(52px,7vw,80px)}}
        @media(max-width:767px){.h1-hero-title{font-size:clamp(66px,17.5vw,105px);line-height:.78;letter-spacing:-.055em}.h1-hero-title span{display:block;margin-top:.06em}.h1-hero-subtitle{font-size:clamp(27px,7.4vw,42px)}.h1-section-title{font-size:clamp(48px,10.6vw,68px)}.h1-story-visual:hover .h1-story-photo,.h1-final-section:hover .h1-final-photo{transform:none}.h1-edition-card:active .h1-edition-photo{transform:scale(1.035)}}
        @media(max-width:380px){.h1-hero-title{font-size:clamp(62px,17vw,70px)}.h1-section-title{font-size:46px}.h1-edition-card{max-width:100%}.h1-studio-grid{grid-template-columns:1fr}}
        .h1-premium-product{transition:transform .45s var(--h1-ease),box-shadow .45s ease,border-color .45s ease}
        .h1-premium-product:hover{transform:translateY(-5px);border-color:#cda875;box-shadow:0 24px 48px rgba(55,37,19,.12)}
        .h1-premium-product .hp-card-media{aspect-ratio:1.1/1;border-radius:13px;overflow:hidden}
        .h1-premium-product .hp-card-media img{object-fit:contain;background:#fffdfa}
        .h1-premium-product .hp-card-title{font-size:clamp(23px,2vw,30px);min-height:56px}
        .h1-premium-product .hp-card-content{padding:15px 6px 6px}
        @media(hover:none){.h1-edition-card:hover .h1-edition-photo{transform:scale(1.01);filter:saturate(.86) contrast(1.045)}.h1-premium-product:hover{transform:none}}
        @media(prefers-reduced-motion:reduce){.h1-hero-down svg{animation:none}}
        @media(prefers-reduced-motion:reduce){.h1-root *, .h1-root *::before,.h1-root *::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}


        /* V22: an edge-to-edge campaign and shop in one editorial composition. */
        .h1-root{overflow:visible!important}
        @supports(overflow:clip){.h1-root{overflow-x:clip!important;overflow-y:visible!important}}
        .h1p-root{--paper:#f7f2eb;--ink:#251b15;--muted:#66584b;--line:#d8cbbd;--accent:#a3440b;display:grid;grid-template-columns:minmax(0,55fr) minmax(0,45fr);align-items:start;background:var(--paper);color:var(--ink);scroll-margin-top:85px}
        .h1p-campaign{position:sticky;top:0;align-self:start;min-width:0;height:100vh;height:100svh;min-height:470px;isolation:isolate;overflow:hidden;background:#35271e}
        .h1p-campaign picture,.h1p-campaign img{position:absolute;inset:0;display:block;width:100%;height:100%}
        .h1p-campaign img{object-fit:cover;object-position:64% center;filter:none;image-rendering:auto;animation:h1p-photo-in .65s ease both}
        .h1p-campaign::after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(0deg,rgba(24,15,10,.77),rgba(24,15,10,.12) 36%,transparent 60%)}
        .h1p-caption{position:absolute;z-index:2;left:clamp(22px,4.1vw,76px);right:clamp(22px,4.1vw,76px);bottom:clamp(30px,6vh,78px);color:#fff9f0}
        .h1p-campaign-title{font:800 clamp(38px,5.1vw,96px)/.93 'Manrope',Arial,sans-serif;letter-spacing:-.065em;margin:0 0 15px;text-wrap:balance;max-width:12ch}
        .h1p-caption p{font-size:14px;font-weight:600;line-height:1.5;margin:0;color:#fff5e8}
        .h1p-market{min-width:0;padding:clamp(38px,5vw,88px) clamp(20px,3.3vw,62px) clamp(50px,6vw,100px);min-height:100vh;scroll-margin-top:90px}
        .h1p-shop-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:26px}
        .h1p-shop-title{font:800 clamp(28px,3.1vw,54px)/1.05 'Manrope',Arial,sans-serif;letter-spacing:-.05em;margin:0}
        .h1p-count{color:var(--muted);font-size:12px;font-weight:600;white-space:nowrap}
        .h1p-toolbar{border-bottom:1px solid var(--line);margin-bottom:27px}
        .h1p-filter{display:flex;flex-wrap:wrap;gap:0 clamp(12px,1.4vw,23px);list-style:none;margin:0;padding:0}
        .h1p-filter-button{position:relative;padding:12px 0 14px;min-height:44px;border:0;background:none;color:var(--muted);font:600 13px/1.3 'Manrope',Arial,sans-serif;cursor:pointer;white-space:nowrap}
        .h1p-filter-button::after{content:'';height:2px;position:absolute;bottom:-1px;left:0;right:0;background:var(--ink);transform:scaleX(0);transform-origin:left;transition:transform .25s ease}
        .h1p-filter-button[aria-pressed=true]{color:var(--ink);font-weight:800}.h1p-filter-button[aria-pressed=true]::after,.h1p-filter-button:hover::after{transform:scaleX(1)}
        .h1p-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:34px clamp(12px,1.5vw,24px);align-items:stretch}
        .h1p-product{min-width:0;display:flex;flex-direction:column;animation:h1p-product-in .45s var(--h1-ease) both;animation-delay:var(--delay,0ms)}
        .h1p-product .hp-card-root{display:flex!important;flex:1;flex-direction:column;min-width:0;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;overflow:visible!important}
        .h1p-product .hp-card-media{aspect-ratio:4/5!important;position:relative;overflow:hidden;border:0!important;border-radius:0!important;background:#eee6dc!important}
        .h1p-product .hp-card-media img{display:block;width:100%;height:100%;object-fit:contain!important;transition:transform .7s var(--h1-ease)}
        .h1p-product .hp-card-content{display:flex!important;flex-direction:column;flex:1;min-width:0;padding:12px 0 0!important;background:transparent!important;color:var(--ink)!important}
        .h1p-product .hp-card-title{font-family:inherit!important;font-size:15px!important;font-weight:700!important;letter-spacing:-.015em!important;line-height:1.4!important;min-height:0!important;overflow-wrap:anywhere;color:var(--ink)!important}
        .h1p-product .hp-card-title a,.h1p-product a.hp-card-title{color:inherit!important}
        .h1p-product .hp-card-category,.h1p-product .hp-card-description{display:none!important}
        .h1p-product .hp-card-price-block{margin-top:auto!important;padding-top:6px!important;border-top:0!important;color:var(--ink)!important}
        .h1p-product .hp-card-price{font-size:14px!important;font-weight:700!important;color:var(--ink)!important}
        @media(hover:hover) and (pointer:fine){.h1p-product:hover .hp-card-media img{transform:scale(1.045)}}
        .h1p-empty{padding:clamp(26px,5vw,75px) 0;min-height:180px;display:flex;flex-direction:column;align-items:flex-start;gap:13px}
        .h1p-empty-title{font-size:clamp(19px,2vw,28px);font-weight:700;line-height:1.25;letter-spacing:-.035em;margin:0}
        .h1p-text-link,.h1p-page{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:6px 0;border:0;border-bottom:1px solid var(--ink);background:none;color:var(--ink);font:700 13px/1.4 'Manrope',Arial,sans-serif;cursor:pointer;text-decoration:none}
        .h1p-text-link:hover,.h1p-page:hover{color:var(--accent);border-color:var(--accent)}.h1p-page:disabled{opacity:.45;cursor:default}
        .h1p-paging{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:40px}.h1p-page-count{font-size:13px;font-variant-numeric:tabular-nums;color:var(--muted)}
        .h1p-skeleton{aspect-ratio:4/5;background:linear-gradient(110deg,#eee5da 15%,#f9f4ed 45%,#eee5da 75%);background-size:220% 100%;animation:h1p-shimmer 1.6s linear infinite}
        @keyframes h1p-shimmer{to{background-position-x:-220%}}
        @keyframes h1p-product-in{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
        @keyframes h1p-photo-in{from{opacity:.65}to{opacity:1}}
        .h1p-root :is(button,a):focus-visible{outline:2px solid var(--accent);outline-offset:3px}
        @media(min-width:1600px){.h1p-product .hp-card-title{font-size:16px!important}.h1p-product .hp-card-price{font-size:15px!important}}
        @media(max-width:1050px){.h1p-root{grid-template-columns:minmax(0,48fr) minmax(0,52fr)}.h1p-market{padding-inline:22px}.h1p-campaign-title{font-size:clamp(38px,5.2vw,65px)}}
        @media(max-width:767px){.h1p-root{display:block}.h1p-campaign{position:relative;top:auto;height:68vh;height:68svh;min-height:360px;max-height:650px}.h1p-campaign img{object-position:center}.h1p-campaign-title{font-size:clamp(39px,9.4vw,66px)}.h1p-caption{bottom:30px;left:20px;right:20px}.h1p-market{min-height:0;padding:28px 18px 52px}.h1p-shop-title{font-size:29px}.h1p-shop-head{margin-bottom:13px}.h1p-filter{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;gap:20px}.h1p-toolbar{margin-bottom:20px}.h1p-grid{gap:25px 12px}.h1p-product .hp-card-media{aspect-ratio:1/1.12!important}.h1p-product .hp-card-title{font-size:14px!important}.h1p-product .hp-card-price{font-size:13px!important}}
        @media(prefers-reduced-motion:reduce){.h1p-product,.h1p-skeleton,.h1p-campaign img{animation:none}.h1p-root *{transition:none!important}}

      `}</style>

      {/* V14: logo-only full-height hero, 3.5s auto-changing backgrounds, scroll-down navigation. */}
      <section
        ref={heroRef}
        className="h1-hero-screen relative isolate flex items-center overflow-hidden bg-[#161715] text-[#f8f0e5]"
        aria-label="Hamper One luxury gifting"
      >
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {HERO_SLIDES.map((src, index) => (index !== 0 && (!firstHeroSettled || (!firstHeroFailedRef.current && typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches))) ? null : (
            <picture
              key={index}
              className={`h1-hero-scene ${heroIndex === index ? "is-active" : ""}`}
            >
              <source
                media="(max-width: 767px)"
                srcSet={`${HERO_MOBILE_SLIDES[index]} 900w, ${HERO_MOBILE_SLIDES_HD[index]} 1560w`}
                sizes="100vw"
              />
              <img
                src={src}
                srcSet={`${src} 1920w, ${HERO_SLIDES_UHD[index]} 3840w, ${HERO_SLIDES_8K[index]} 7680w`}
                sizes="100vw"
                alt=""
                decoding="async"
                fetchPriority={index === 0 ? "high" : "low"}
                loading="eager"
                onLoad={() => onHeroImageLoad(index)}
                onError={() => onHeroImageError(index)}
                className="h1-hero-scene-image"
              />
            </picture>
          ))}
          <div className="h1-hero-shade" />
        </div>

        {/* Intentionally only the approved logo is visible as hero text. */}
        <div className="relative mx-auto w-full max-w-[1680px] pl-3 pr-3 pb-28 pt-[145px] sm:pl-7 sm:pr-10 sm:pb-32 sm:pt-[155px] lg:pl-[3%] lg:pr-[6%] lg:pb-32">
          <div className="max-w-[1116px]">
            <h1 className="h1-wordmark-heading h1-hero-enter-2">
              <TypedHamperOneWordmark active={wordmarkWriting} />
            </h1>
          </div>
        </div>

        {/* Single bottom-center cue scrolls to collections; images never need controls. */}
        <button
          type="button"
          className="h1-hero-down"
          aria-label="Scroll down to the Hamper One collections"
          onClick={() => scrollToSection("h1-collections")}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 4v16m-7-7 7 7 7-7" />
          </svg>
        </button>
      </section>


      {/* Campaign and shopping rail: no overlay behind live product information. */}
      <div id="h1-collections" className="h1p-root">
        <div className="h1p-campaign">
          <picture key={campaignIndex} aria-hidden="true">
            <source media="(max-width: 767px)" srcSet={`${HERO_MOBILE_SLIDES[campaignIndex]} 900w, ${HERO_MOBILE_SLIDES_HD[campaignIndex]} 1560w`} sizes="100vw" />
            <img src={HERO_SLIDES[campaignIndex]} srcSet={`${HERO_SLIDES[campaignIndex]} 1920w, ${HERO_SLIDES_UHD[campaignIndex]} 3840w, ${HERO_SLIDES_8K[campaignIndex]} 7680w`} sizes="100vw" alt="" decoding="async" loading="lazy" />
          </picture>
          <div className="h1p-caption">
            <h2 className="h1p-campaign-title">{campaignTitle}</h2>
            {!selectedEdition && <p>Ready-to-gift luxury hampers.</p>}
          </div>
        </div>
        <section id="h1-products" className="h1p-market" aria-labelledby="h1p-shop-title">
          <div className="h1p-shop-head" data-h1-reveal>
            <h2 id="h1p-shop-title" className="h1p-shop-title">The collection</h2>
            <span className="h1p-count" role="status">{productsLoading ? "Loading…" : productsError ? "Unavailable" : `${premiumProducts.length} ${premiumProducts.length === 1 ? "hamper" : "hampers"}${Number(premiumPagination?.totalPages || 1) > 1 ? " / page" : ""}`}</span>
          </div>
          <nav className="h1p-toolbar" aria-label="Filter premium hampers by edition">
            <ul className="h1p-filter">
              {EDITION_FILTERS.map((edition) => (
                <li key={edition.value || "all"}>
                  <button type="button" className="h1p-filter-button" aria-pressed={selectedEdition === edition.value} onClick={() => chooseEdition(edition.value)}>{edition.label}</button>
                </li>
              ))}
            </ul>
          </nav>
          {productsError ? (
            <div className="h1p-empty" role="alert">
              <h3 className="h1p-empty-title">Unable to load hampers.</h3>
              <button className="h1p-text-link" type="button" onClick={() => setPremiumRetry((value) => value + 1)}>Try again <Icon name="arrow" /></button>
            </div>
          ) : productsLoading ? (
            <div className="h1p-grid" aria-label="Loading premium hampers" aria-busy="true">
              {Array.from({ length: 6 }, (_, index) => <div className="h1p-skeleton" key={index} aria-hidden="true" />)}
            </div>
          ) : (
            <>
              {premiumProducts.length ? (
                <div className="h1p-grid">
                  {premiumProducts.map((product, index) => (
                    <article className="h1p-product" style={{ "--delay": `${Math.min(index, 5) * 65}ms` }} key={product._id || product.id || product.skuId}>
                      <ProductCard product={{ ...product, shortDescription: "" }} />
                    </article>
                  ))}
                </div>
              ) : (
                <div className="h1p-empty">
                  <h3 className="h1p-empty-title">No hampers available yet.</h3>
                  {selectedEdition ? (
                    <button className="h1p-text-link" type="button" onClick={() => chooseEdition("")}>View all hampers <Icon name="arrow" /></button>
                  ) : (
                    <Link className="h1p-text-link" to="/gifts">Explore shop <Icon name="arrow" /></Link>
                  )}
                </div>
              )}
              {Number(premiumPagination?.totalPages || 1) > 1 && (
                <nav className="h1p-paging" aria-label="Premium hamper pages">
                  <button className="h1p-page" type="button" disabled={premiumPage <= 1} onClick={() => { setPremiumPage((value) => Math.max(1, value - 1)); scrollToSection("h1-products"); }}><Icon name="left" /> Previous</button>
                  <span className="h1p-page-count" aria-live="polite">{premiumPage} / {premiumPagination.totalPages}</span>
                  <button className="h1p-page" type="button" disabled={premiumPage >= Number(premiumPagination.totalPages)} onClick={() => { setPremiumPage((value) => value + 1); scrollToSection("h1-products"); }}>Next <Icon name="arrow" /></button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

    </main>
  );
}
