const messages = {
  th: {
    name: 'ไทย',
    appTitle: 'คำนวณแพ็กเกจ BTS Xtreme Savings',
    regionBadge: 'TH · BTS 2026',
    help: 'วิธีใช้และการตั้งค่า',
    language: 'ภาษา',
    share: 'แชร์ลิงก์แอป',
    shareResultBtn: 'แชร์',
    shareIncludeScenarioLabel: 'แนบข้อมูลวันเดินทาง ค่าโดยสาร และลิงก์ #-พารามิเตอร์ตอนแชร์',
    sharePublicText: 'คำนวณแพ็กเกจ BTS Xtreme Savings (TH 2026): เทียบจ่ายตามจริง vs แพ็กเกจ 15 / 25 / 35 เที่ยว 30 วัน พร้อมข้อมูลนโยบาย MRT/สายสีแดง คำนวณในเบราว์เซอร์ 100%',
    shareCopied: 'คัดลอกลิงก์แอปแล้ว (ไม่รวมข้อมูลการเดินทางส่วนตัว)',
    copySummary: 'คัดลอก',
    exportCsvBtn: 'CSV',
    printBtn: 'พิมพ์',
    reset: 'รีเซ็ต',
    close: 'ปิด',
    undo: 'เลิกทำ',
    copied: 'คัดลอกผลคำนวณแล้ว',
    copiedSuccess: 'คัดลอกผลคำนวณและลิงก์แล้ว',
    copyFallback: 'คัดลอกอัตโนมัติไม่พร้อมใช้งาน — กรุณาคัดลอกข้อความด้านล่าง',
    copyManualHint: 'เลือกและคัดลอกสรุปผลคำนวณ:',
    clear: 'รีเซ็ต',
    csvExported: 'ส่งออกไฟล์ CSV แล้ว',
    resetDone: 'รีเซ็ตกลับเป็นตัวอย่างเริ่มต้นแล้ว',
    storageRecoveryMsg: 'ข้อมูลที่บันทึกไว้ใช้รูปแบบใหม่กว่าหรืออ่านไม่ได้ ระบบจึงใช้ค่าเริ่มต้นที่ปลอดภัย',
    storageRecoverBtn: 'ล้างข้อมูลที่บันทึก',
    storageRecovered: 'ล้างข้อมูลที่บันทึกแล้ว',
    errorRecovery: 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณารีเซ็ตข้อมูลหรือโหลดหน้าใหม่',
    lawReviewText: 'อัตราแพ็กเกจ BTS Xtreme Savings รอบ 1 เม.ย. 2569 – 31 มี.ค. 2570 และส่วนต่อขยายใหม่เริ่ม 1 พ.ย. 2568 โปรดตรวจสอบอัตราล่าสุดที่ bts.co.th และ mrta.co.th สำหรับนโยบายปี 2570',

    heroLabel: 'ทางเลือก BTS สายสีเขียวหลักที่คุ้มสุดใน 30 วัน',
    per30dSuffix: ' / 30 วัน',
    subMetricSavingsFmt: 'ประหยัด {savings}/30 วัน เทียบอันดับรอง · เฉลี่ย {perTrip}/เที่ยว ({trips} เที่ยว/30 วัน)',
    statusWinnerSavingsFmt: '{winner} · ประหยัด {savings}',
    statusWinnerTieFmt: '{winner} · ราคาเท่ากัน',
    statusPaused: 'หยุดคำนวณชั่วคราว — ตรวจสอบตัวเลข',

    optNamePayg: 'จ่ายตามจริง (เที่ยวเดียว)',
    optNamePkg15: 'แพ็กเกจ 15 เที่ยว',
    optNamePkg25: 'แพ็กเกจ 25 เที่ยว',
    optNamePkg35: 'แพ็กเกจ 35 เที่ยว',

    barPaygLabel: 'จ่ายตามจริง (เที่ยวเดียว)',
    barPkg15Label: '15 เที่ยว (30 วัน)',
    barPkg25Label: '25 เที่ยว (30 วัน)',
    barPkg35Label: '35 เที่ยว (30 วัน)',
    barPkg15ExcessFmt: '15 เที่ยว (+{excess} เที่ยว)',
    barPkg25ExcessFmt: '25 เที่ยว (+{excess} เที่ยว)',
    barPkg35ExcessFmt: '35 เที่ยว (+{excess} เที่ยว)',

    kpiTripsLabel: 'เที่ยวเดินทาง / 30 วัน',
    kpiTripsFmt: '{trips} เที่ยว',
    kpiTripsSubFmt: 'ไป-กลับ {days} วัน/สัปดาห์ + พิเศษ {extra} เที่ยว',
    kpiPerTripLabel: 'ค่าโดยสารเฉลี่ย / เที่ยว',
    kpiPerTripSubFmt: 'ประมาณการ 12 รอบ (360 วัน): {annual}',
    kpiBreakEvenLabel: 'จุดคุ้มทุนแพ็กเกจ 15 เที่ยว',
    kpiBreakEvenFmt: '{trips} เที่ยว / 30 วัน',
    kpiBreakEvenUnreachable15: 'ไม่คุ้มทุน (> 15)',
    kpiBreakEvenSubFmt: 'จุดคุ้มทุน 35 เที่ยว: {trips35} เที่ยว/30 วัน',
    kpiBreakEvenSubUnreachable35: 'จุดคุ้มทุน 35 เที่ยว: ไม่คุ้มทุน (> 35)',
    kpiSavingsPaygLabel: 'ประหยัดเทียบจ่ายตามจริง',
    kpiSavingsPaygSubFmt: 'ราคาแพ็กเกจ: {p15} / {p25} / {p35}',

    presetLabel: 'ตัวอย่างด่วน (4 ผู้ชนะต่างกัน)',
    presetPayg: 'ระยะสั้น · ฿28',
    presetPkg15: '2 วัน/สัปดาห์ · 15 เที่ยว',
    presetPkg25: 'ไฮบริด 3 วัน · 25 เที่ยว',
    presetPkg35: 'ทำงาน 4 วัน+ · 35 เที่ยว',

    fareTierLabel: 'ประเภทบัตร Rabbit (BTS Xtreme Savings ระยะไกล)',
    tierAdult: 'บุคคลทั่วไป (฿570 / ฿900 / ฿1,190)',
    tierStudent: 'นักเรียน/นักศึกษา (฿465 / ฿725 / ฿945)',
    tierHintAdult: 'สายสีเขียวหลัก 26 สถานี รอบ 1 เม.ย. 2569 (ระยะไกล): 15 เที่ยว ฿570 (฿38) · 25 เที่ยว ฿900 (฿36) · 35 เที่ยว ฿1,190 (฿34)',
    tierHintStudent: 'บัตรแรบบิทนักเรียน/นักศึกษา รอบ 1 เม.ย. 2569 (ระยะไกล): 15 เที่ยว ฿465 (฿31) · 25 เที่ยว ฿725 (฿29) · 35 เที่ยว ฿945 (฿27)',

    singleFareLabel: 'ค่าโดยสารเที่ยวเดียวสายหลักต่อเที่ยว (17–47 บาท)',
    weekdayDaysLabel: 'วันทำงาน จ.–ศ. ต่อสัปดาห์ (0–5)',
    weekendDaysLabel: 'วันเสาร์–อาทิตย์ต่อสัปดาห์ (0–2)',
    extraTripsLabel: 'เที่ยวพิเศษเพิ่มเติมต่อ 30 วัน (0–40)',

    insightPaygWinsFmt: 'เดินทาง {trips} เที่ยวที่เที่ยวละ {fare} จ่ายตามจริง {payg} ถูกกว่า {next} ({nextCost}) อยู่ {savings} — ไม่จำเป็นต้องซื้อแพ็กเกจล่วงหน้า',
    insightTieFmt: 'ราคาเท่ากันเป๊ะ: {winner} และ {next} อยู่ที่ {cost} สำหรับ {trips} เที่ยว/30 วัน — เลือก {winner} จะผูกมัดล่วงหน้าน้อยกว่าที่ราคาเดียวกัน',
    insightPkg15WinsFmt: 'แพ็กเกจ 15 เที่ยว ({pkgCost}{excessNote}) คุ้มสุด ประหยัดกว่า {next} ({nextCost}) อยู่ {savings} และถูกกว่าจ่ายตามจริง {vsPayg}',
    insightPkg25WinsFmt: 'แพ็กเกจ 25 เที่ยว ({pkgCost}{excessNote}) คุ้มสุด ประหยัดกว่า {next} ({nextCost}) อยู่ {savings} และถูกกว่าจ่ายตามจริง {vsPayg}',
    insightPkg35WinsFmt: 'แพ็กเกจ 35 เที่ยว ({pkgCost}{excessNote}) คุ้มสุด ประหยัดกว่า {next} ({nextCost}) อยู่ {savings} และถูกกว่าจ่ายตามจริง {vsPayg}',
    excessNoteSingularFmt: ' รวมเที่ยวเกิน 1 เที่ยวที่เที่ยวละ {fare}',
    excessNoteFmt: ' รวมเที่ยวเกิน {excess} เที่ยวที่เที่ยวละ {fare}',

    invalidIntFmt: 'กรุณากรอกจำนวนเต็มระหว่าง {min} ถึง {max}',
    dateNotApplicableHint: 'วันที่ประเมินอยู่นอกช่วงอัตราค่าโดยสาร BTS 2568–2569',

    formulaRuleBar: 'คำนวณบาทเต็มแม่นยำ (BigInt HALF_UP/CEIL) · ปัดรอบ 30 วันครั้งเดียว · เที่ยวเกินแพ็กเกจคิดอัตราจ่ายตามจริง · ไม่รวมค่าส่วนต่อขยาย/MRT',
    traceLabel: 'ชุดกติกาที่ใช้งาน:',
    disclaimerShort: 'ใช้ประมาณการเฉพาะ BTS สายสีเขียวหลัก 26 สถานี (ไม่รวมส่วนต่อขยายที่ปรับเป็น 17–45 บาทตั้งแต่ 1 พ.ย. 2568) และแยกจาก MRT สายสีน้ำเงิน/ม่วง/สายสีแดง',

    rulesHeading: 'อัตรา BTS Xtreme Savings (1 เม.ย. 2569 – 31 มี.ค. 2570) และส่วนต่อขยาย',
    rulesBody: 'BTS สายสีเขียวหลัก 26 สถานี (หมอชิต–อ่อนนุช และ สนามกีฬาแห่งชาติ–วงเวียนใหญ่): ค่าโดยสารเที่ยวเดียว 17, 25, 28, 32, 35, 40, 43, 47 บาท แอปนี้คำนวณแพ็กเกจ Xtreme Savings 30 วันแบบระยะไกล (Long-Journey รอบ 1 เม.ย. 2569 – 31 มี.ค. 2570) — บุคคลทั่วไป: 15 เที่ยว = 570 บาท (38 บาท/เที่ยว), 25 เที่ยว = 900 บาท (36), 35 เที่ยว = 1,190 บาท (34); นักเรียน/นักศึกษา: 15 เที่ยว = 465 บาท (31), 25 เที่ยว = 725 บาท (29), 35 เที่ยว = 945 บาท (27) (หมายเหตุ: BTS มีแพ็กเกจระยะสั้น ≤4 สถานีแยกต่างหากที่ 405 / 650 / 875 บาท) ตั้งแต่ 1 พ.ย. 2568 กทม. ยกเลิกอัตราส่วนต่อขยายเหมา 15 บาท เปลี่ยนเป็นคิดตามระยะทาง 17–45 บาท โดยภายใต้เงื่อนไขแพ็กเกจ Xtreme Savings มีส่วนเพิ่มส่วนต่อขยาย 17–25 บาท ทั่วไป / 12–17 บาท นักเรียน และเพดานรวมสายหลัก+ส่วนต่อขยายตามเงื่อนไขแพ็กเกจสูงสุด 65 บาท ทั่วไป / 49 บาท นักเรียน (ไม่ใช้เป็นเพดานทั่วไปของการเดินทางด้วยเงินเติมบัตรนักเรียนแบบปกติทุกเส้นทาง)',
    scopeHeading: 'สถานะนโยบาย 20 บาท, MRT สายสีน้ำเงิน และเงื่อนไขปี 2570',
    scopeBody: 'นโยบายรถไฟฟ้า 20 บาทตลอดสายเดิม (สายสีม่วงและสายสีแดง) สิ้นสุดช่วงทดลองและเปลี่ยนเป็นบัตรเหมาจ่ายรายวัน 40 บาท/วัน สำหรับบุคคลทั่วไป (30 บาท/วัน นักเรียน) ผ่านบัตร EMV Contactless ตั้งแต่ 1 ธ.ค. 2568 (ขยายถึง 31 ธ.ค. 2570) ส่วน MRT สายสีน้ำเงินปรับอัตราตามดัชนี CPI เป็น 17–44 บาทตั้งแต่ 3 ก.ค. 2569 ทั้งนี้ ครม. เห็นชอบกรอบเพดานค่าโดยสารข้ามสาย 17–45 บาท/เที่ยว สำหรับคนไทยที่ลงทะเบียนผ่านแอปเป๋าตัง เริ่ม 1 ม.ค. 2570 (ไม่ครอบคลุมชาวต่างชาติ) โดยตามประกาศรัฐบาล (thaigov.go.th/th/news/171786) ตั้งแต่ 1 ม.ค. 2570 สิทธิ์เหมาจ่ายรายวัน 40 บาทสายสีแดง/ม่วง และเพดานข้ามสาย 17–45 บาทไม่สามารถใช้ร่วมกันได้ (ต้องเลือกใช้อย่างใดอย่างหนึ่ง)',
    disclaimerHeading: 'ข้อจำกัดความรับผิดชอบและความเป็นส่วนตัว',
    disclaimerBody: 'การคำนวณทั้งหมดทำงานในเบราว์เซอร์ของคุณ 100% ไม่มีการส่งข้อมูลไปเซิร์ฟเวอร์ ปุ่มแชร์จะแชร์เฉพาะลิงก์แอปโดยไม่แนบข้อมูลวันเดินทางหรือค่าโดยสาร เว้นแต่คุณเปิดเลือกแนบพารามิเตอร์เอง โปรดตรวจสอบราคาและเงื่อนไขล่าสุดที่ bts.co.th และ mrta.co.th',

    summaryTemplate: 'BTS Xtreme Savings ({tier}) · เที่ยวละ {fare} · {days} วัน/สัปดาห์ + {extra} เที่ยวพิเศษ ({trips} เที่ยว/30 วัน)\nทางเลือกคุ้มสุด: {winner} ({best}/30 วัน · เฉลี่ย {perTrip}/เที่ยว, ประหยัด {savings})\nจ่ายตามจริง: {payg} | 15 เที่ยว: {p15} | 25 เที่ยว: {p25} | 35 เที่ยว: {p35}',
    csvColItem: 'รายการ',
    csvColValue: 'ค่า',
    csvColUnit: 'หน่วย',
    csvRowLowest: 'ค่าใช้จ่ายต่ำสุดต่อ 30 วัน',
    csvRowSavingsNext: 'ประหยัดเทียบอันดับรอง',
    csvUnitTier: 'ประเภทบัตร',
    csvUnitThbTrip: 'บาท/เที่ยว',
    csvUnitDaysWk: 'วัน/สัปดาห์',
    csvUnitTrips30d: 'เที่ยว/30 วัน',
    csvUnitThb30d: 'บาท/30 วัน',
    csvUnitThbYr: 'บาท/360 วัน',
    csvUnitOption: 'ทางเลือก',

    checkUpdate: 'ตรวจสอบอัปเดตและติดตั้ง',
    checking: 'กำลังตรวจสอบอัปเดต…',
    latest: 'คุณใช้เวอร์ชันล่าสุดแล้ว',
    updated: 'อัปเดตแล้ว กรุณาเปิดแอปใหม่เพื่อใช้เวอร์ชันล่าสุด',
    updateFailed: 'ไม่สามารถตรวจสอบอัปเดตได้ในขณะนี้',
    updates: 'แอปที่ติดตั้งจะอัปเดตเฉพาะเมื่อคุณกด “ตรวจสอบอัปเดตและติดตั้ง”',
    browserUpdates: 'เวอร์ชันเว็บเบราว์เซอร์จะรับอัปเดตเมื่อออนไลน์ ดาวน์โหลดไฟล์ HTML ออฟไลน์เพื่อเก็บสำเนาคงที่',
    download: 'ดาวน์โหลด HTML ออฟไลน์',
    downloadHelp: 'บันทึกไฟล์ HTML แบบสแตนด์อโลนที่ใช้งานออฟไลน์ได้ 100%',
    fixedVersion: 'นี่คือไฟล์ HTML ออฟไลน์แบบคงที่ จะไม่อัปเดตตัวเองอัตโนมัติ',
    pastTitle: 'ประวัติเวอร์ชัน',
    pastCurrent: 'เวอร์ชันปัจจุบัน',
    pastHint: 'เวอร์ชันเก่าจะโหลดเฉพาะเมื่อคุณกดเปิดดู',
    openPast: 'เปิด',
    savePast: 'บันทึก',
    pastAll: 'แสดงทุกเวอร์ชัน',
    pastLoading: 'กำลังโหลดประวัติเวอร์ชัน…',
    pastEmpty: 'ยังไม่มีเวอร์ชันที่เก็บถาวร',
    pastUnavailable: 'ไม่สามารถดูประวัติเวอร์ชันขณะออฟไลน์',
    installApple: 'เปิดใน Safari แตะปุ่มแชร์ แล้วเลือก “เพิ่มไปยังหน้าจอโฮม”',
    installAndroid: 'เปิดใน Chrome แตะเมนู แล้วเลือก “ติดตั้งแอป” หรือ “เพิ่มลงในหน้าจอหลัก”',
    author: "TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย",
    moreApps: 'แอปเพิ่มเติมจาก TaiOne ↗',
    moreAppsAria: 'ดูแอปเพิ่มเติมจาก TaiOne',
    feedback: 'แจ้งปัญหา / เสนอแนะ / ขอฟีเจอร์'
  },
  en: {
    name: 'English',
    appTitle: 'Bangkok BTS Xtreme Savings Calculator',
    regionBadge: 'TH · BTS 2026',
    help: 'Help & settings',
    language: 'Language',
    share: 'Share app link',
    shareResultBtn: 'Share',
    shareIncludeScenarioLabel: 'Include my fare, commute days & #-link when sharing',
    sharePublicText: 'Bangkok BTS Xtreme Savings Calculator (TH 2026): Compare Pay-As-You-Go vs. 15 / 25 / 35-Trip 30-Day packages + MRT/Red Line policy 100% locally.',
    shareCopied: 'App link copied (without personal commute inputs)',
    copySummary: 'Copy',
    exportCsvBtn: 'CSV',
    printBtn: 'Print',
    reset: 'Reset',
    close: 'Close',
    undo: 'Undo',
    copied: 'Summary copied',
    copiedSuccess: 'Summary and scenario link copied',
    copyFallback: 'Automatic copy unavailable — copy the selected text below.',
    copyManualHint: 'Select and copy the calculation:',
    clear: 'Reset',
    csvExported: 'CSV exported',
    resetDone: 'Reset to default example',
    storageRecoveryMsg: 'Saved settings used a newer or unreadable format. Safe defaults are active.',
    storageRecoverBtn: 'Reset saved data',
    storageRecovered: 'Saved data cleared',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    lawReviewText: 'Official BTS Xtreme Savings Long-Journey packages (effective 2026-04-01 to 2027-03-31) & BMA extension revision (2025-11-01). Verify bts.co.th & mrta.co.th for 2027 fare-cap rules.',

    heroLabel: 'Cheapest BTS Green Line Core option (30 days)',
    per30dSuffix: ' / 30d',
    subMetricSavingsFmt: 'Saves {savings}/30d vs next best · ~{perTrip}/trip ({trips} trips/30d)',
    statusWinnerSavingsFmt: '{winner} · save {savings}',
    statusWinnerTieFmt: '{winner} · exact tie',
    statusPaused: 'Calculation paused — check input',

    optNamePayg: 'Pay-As-You-Go',
    optNamePkg15: '15-Trip Package',
    optNamePkg25: '25-Trip Package',
    optNamePkg35: '35-Trip Package',

    barPaygLabel: 'Pay-As-You-Go (Single)',
    barPkg15Label: '15-Trip (30d)',
    barPkg25Label: '25-Trip (30d)',
    barPkg35Label: '35-Trip (30d)',
    barPkg15ExcessFmt: '15-Trip (+{excess} PAYG)',
    barPkg25ExcessFmt: '25-Trip (+{excess} PAYG)',
    barPkg35ExcessFmt: '35-Trip (+{excess} PAYG)',

    kpiTripsLabel: 'Estimated trips / 30 days',
    kpiTripsFmt: '{trips} trips',
    kpiTripsSubFmt: '{days} d/wk round-trip + {extra} extra',
    kpiPerTripLabel: 'Effective cost / trip',
    kpiPerTripSubFmt: '12-cycle (360d) est.: {annual}',
    kpiBreakEvenLabel: '15-Trip break-even',
    kpiBreakEvenFmt: '{trips} trips / 30d',
    kpiBreakEvenUnreachable15: 'None (> 15)',
    kpiBreakEvenSubFmt: '35-Trip break-even: {trips35} trips/30d',
    kpiBreakEvenSubUnreachable35: '35-Trip break-even: None (> 35)',
    kpiSavingsPaygLabel: 'Savings vs Pay-As-You-Go',
    kpiSavingsPaygSubFmt: 'Packages: {p15} / {p25} / {p35}',

    presetLabel: 'Quick scenarios (4 distinct winners)',
    presetPayg: 'Short hop · ฿28',
    presetPkg15: '2 d/wk · 15-Trip',
    presetPkg25: 'Hybrid 3d · 25-Trip',
    presetPkg35: 'Full-time 4d+ · 35-Trip',

    fareTierLabel: 'Rabbit Card tier (BTS Xtreme Savings Long-Journey)',
    tierAdult: 'Adult (฿570 / ฿900 / ฿1,190)',
    tierStudent: 'Student (฿465 / ฿725 / ฿945)',
    tierHintAdult: 'Core 26 stations (Long-Journey, eff. 2026-04-01): 15-Trip THB 570 (38/trip) · 25-Trip THB 900 (36) · 35-Trip THB 1,190 (34).',
    tierHintStudent: 'Student Rabbit Card (Long-Journey, eff. 2026-04-01): 15-Trip THB 465 (31/trip) · 25-Trip THB 725 (29) · 35-Trip THB 945 (27).',

    singleFareLabel: 'BTS Core single-journey fare per trip (THB 17–47)',
    weekdayDaysLabel: 'Weekdays Mon–Fri per week (0–5)',
    weekendDaysLabel: 'Weekend days Sat–Sun per week (0–2)',
    extraTripsLabel: 'Extra single trips per 30 days (0–40)',

    insightPaygWinsFmt: 'At {trips} trips at {fare}/trip, Pay-As-You-Go ({payg}) beats {next} ({nextCost}) by {savings} — no upfront package needed.',
    insightTieFmt: 'Exact cost tie: {winner} and {next} both cost {cost} for {trips} trips/30d — {winner} gives lower upfront commitment at the exact same cost.',
    insightPkg15WinsFmt: '15-Trip Package ({pkgCost}{excessNote}) wins by {savings} over {next} ({nextCost}) and saves {vsPayg} vs Pay-As-You-Go.',
    insightPkg25WinsFmt: '25-Trip Package ({pkgCost}{excessNote}) wins by {savings} over {next} ({nextCost}) and saves {vsPayg} vs Pay-As-You-Go.',
    insightPkg35WinsFmt: '35-Trip Package ({pkgCost}{excessNote}) wins by {savings} over {next} ({nextCost}) and saves {vsPayg} vs Pay-As-You-Go.',
    excessNoteSingularFmt: ' incl. 1 excess trip at {fare}',
    excessNoteFmt: ' incl. {excess} excess trips at {fare}',

    invalidIntFmt: 'Enter a whole number between {min} and {max}.',
    dateNotApplicableHint: 'Evaluation date is outside the active 2025–2026 BTS tariff period.',

    formulaRuleBar: 'Exact whole-THB math (BigInt HALF_UP/CEIL) · Single-step 30d rounding · Excess trips billed at PAYG fare · Core 26 stations only',
    traceLabel: 'Active ruleset:',
    disclaimerShort: 'Indicative comparison for BTS Green Line Core 26 stations only. Excludes BMA extension surcharges (distance-based THB 17–45 since 2025-11-01) and separate MRT/Red Line fares.',

    rulesHeading: 'Official BTS Xtreme Savings (2026-04-01 to 2027-03-31) & Extensions',
    rulesBody: 'BTS Green Line Core 26 stations (Mo Chit–On Nut & National Stadium–Wongwian Yai): single-journey fares are THB 17, 25, 28, 32, 35, 40, 43, 47. This calculator models the Long-Journey Xtreme Savings 30-day trip packages (promo period 2026-04-01 to 2027-03-31) — Adult: 15 trips = THB 570 (38/trip), 25 trips = THB 900 (36/trip), 35 trips = THB 1,190 (34/trip); Student: 15 trips = THB 465 (31/trip), 25 trips = THB 725 (29/trip), 35 trips = THB 945 (27/trip). (BTS also sells separate Short-Journey <=4 stations packages at THB 405 / 650 / 875.) Effective 2025-11-01, BMA abolished the old THB 15 flat extension rate and introduced distance-based extension fares (THB 17–45). Under Xtreme Savings package terms, package holders entering extensions pay an additional THB 17–25 Adult / THB 12–17 Student with combined package limits of THB 65 Adult / THB 49 Student (package-specific terms; not a universal cap for all ordinary Student Rabbit stored-value journeys).',
    scopeHeading: 'MRT Blue Line & 2026–2027 Policy Status (40 THB vs 17–45 THB Cap)',
    scopeBody: 'Thailand’s original THB 20 flat-fare pilot on the MRT Purple Line and SRT Red Line ended and transitioned from 2025-12-01 to a THB 40/day Adult (THB 30/day Student) EMV contactless daily cap across Purple + Red lines (extended through 2027-12-31). MRT Blue Line fares were revised downward under CPI indexing to THB 17–44 effective 2026-07-03 (metro.bemplc.co.th). Starting 2027-01-01, the Thai Cabinet approved a multi-line THB 17–45 per-trip cap for registered Thai nationals via Paotang (foreign nationals pay standard distance fares); per thaigov.go.th/th/news/171786, the THB 40 Red/Purple daily cap and the THB 17–45 cross-line cap are mutually exclusive (commuters must choose one).',
    disclaimerHeading: 'Disclaimer & Privacy',
    disclaimerBody: 'All calculations run 100% locally in your browser with zero network requests. Share defaults to the public app URL only without your fare or commute days unless you explicitly opt in. Always verify final prices at bts.co.th and mrta.co.th.',

    summaryTemplate: 'BTS Xtreme Savings ({tier}) · {fare}/trip · {days} d/wk + {extra} extra ({trips} trips/30d)\nBest option: {winner} ({best}/30d · ~{perTrip}/trip, save {savings})\nPAYG: {payg} | 15-Trip: {p15} | 25-Trip: {p25} | 35-Trip: {p35}',
    csvColItem: 'Item',
    csvColValue: 'Value',
    csvColUnit: 'Unit',
    csvRowLowest: 'Lowest 30-day cost',
    csvRowSavingsNext: 'Savings vs next best',
    csvUnitTier: 'tier',
    csvUnitThbTrip: 'THB/trip',
    csvUnitDaysWk: 'days/wk',
    csvUnitTrips30d: 'trips/30d',
    csvUnitThb30d: 'THB/30d',
    csvUnitThbYr: 'THB/360d',
    csvUnitOption: 'option',

    checkUpdate: 'Check for updates and install',
    checking: 'Checking for updates…',
    latest: 'You already have the latest version.',
    updated: 'Updated. Reopen the app to use the new version.',
    updateFailed: 'Could not check for updates right now.',
    updates: 'Installed apps only update when you tap “Check for updates and install”.',
    browserUpdates: 'The browser version fetches updates when online. Download offline HTML for a fixed local copy.',
    download: 'Download offline HTML',
    downloadHelp: 'Saves a standalone HTML file that works completely offline.',
    fixedVersion: 'This is a fixed offline HTML copy. It never updates itself automatically.',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Archived versions are only loaded on demand.',
    openPast: 'Open',
    savePast: 'Save',
    pastAll: 'Show all versions',
    pastLoading: 'Loading version history…',
    pastEmpty: 'No archived versions yet.',
    pastUnavailable: 'Version history is unavailable offline.',
    installApple: 'Open in Safari, tap Share, then choose “Add to Home Screen”.',
    installAndroid: 'Open in Chrome, open the menu, then choose “Install app” or “Add to Home screen”.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'Explore more apps by TaiOne',
    feedback: 'Report issue / suggestion / wish'
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (base === 'th') return 'th';
  if (base === 'en') return 'en';
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
