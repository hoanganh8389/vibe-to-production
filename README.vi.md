# Vibe to Production

[English](README.md) · **Tiếng Việt**

<!-- [2026-12-08 12:12 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mở đầu nói với anh em dev; tám mục theo chuẩn README -->
**Mang thứ bạn đã xây tới. Giữ phần đang chạy tốt. Chuẩn hoá phần còn lại.**

> Trạng thái: `0.1.0-alpha.0`. Kết quả dưới đây chạy trên một fixture tổng hợp và hai app công khai (RealWorld Express, OWASP NodeGoat). Kết quả đo: [BENCHMARKS.md](BENCHMARKS.md).

Anh em đã có một ứng dụng đang chạy, có thể viết cùng trợ lý AI. Repo này giúp anh em biết còn thiếu gì để người khác tin dùng được, mà không vứt ứng dụng đi:

1. **Audit** chỉ đọc: repo có gì, làm gì, rủi ro ở đâu.
2. **Harden**: biến quy tắc nghiệp vụ thành ca kiểm chạy được, quyết định từng tài sản giữ hay đổi, sửa chỗ hỏng.
3. **Document** từ lượt chạy thật: hướng dẫn kèm ảnh chụp thật, bị từ chối khi ứng dụng đã đổi.
4. **Publish**: trang ứng viên phát hành, mỗi tuyên bố trỏ tới một ca kiểm đã đạt.

Repo cũ không phải mã bỏ đi. Đó là bản mô tả nghiệp vụ chính xác nhất đang có. Quyết định mặc định cho mọi tài sản là GIỮ. Anh em vẫn làm chủ phần mã đã bỏ công viết, không tốn token nhờ AI viết lại thứ đang chạy tốt, và đóng gói bản ứng viên phát hành từ bằng chứng chứ không từ lời hứa.

<!-- opensilk:campaign:start -->
<p align="center"><a href="https://github.com/hoanganh8389/awesome-kill-saas"><img src="https://raw.githubusercontent.com/hoanganh8389/opensilk-growth/main/brand/kill-saas-now.vi.svg" alt="Bỏ SaaS chỉ trong 10 phút, 90% đã xong, nếu bạn muốn." width="720"></a></p>

**Bỏ SaaS chỉ trong 10 phút, 90% đã xong, nếu bạn muốn.**

**Bỏ một SaaS. Làm chủ doanh nghiệp của bạn.**

- **Sở hữu khách hàng** — [Open Cake](https://github.com/hoanganh8389/open-cake).
- **Sở hữu bán hàng** — [Open-Kiot](https://github.com/hoanganh8389/open-kiot) & [Open POS](https://github.com/hoanganh8389/open-pos).
- **Sở hữu số liệu** — [Open-Kế toán](https://github.com/hoanganh8389/open-ketoan).
- **Sở hữu công nghệ** — [Open Backend](https://github.com/hoanganh8389/open-backend).

<sub>Bỏ nghĩa là tự chọn dừng thuê bao, sau khi đã chuyển dữ liệu, sao lưu và nghiệm thu. Thấy SaaS vẫn hợp thì cứ giữ.</sub>
<!-- opensilk:campaign:end -->

<!-- opensilk:value:start -->
> **AI có trí thông minh. Silks trao cho AI kinh nghiệm.**
>
> **Agent Less. Build More.** Tại sao phải trả tiền cho AI để giải quyết lại một vấn đề đã được giải quyết?
>
> - **Less Rebuilding:** dùng lại nền tảng Open Backend.
> - **Less Rewriting:** dùng lại năng lực đã có trong Open BA.
> - **Less Rediscovery:** dùng lại tri thức nghiệp vụ qua Silk Thread.
>
> **Repo này — Less Rebuilding:** cổng nghiệm thu cho app anh em đã xây.
>
> [Thử AgentLess Skill](https://github.com/hoanganh8389/agentless-skill#quick-start) · [Open Backend](https://github.com/hoanganh8389/open-backend) · [Open BA](https://bizcity.vn/open-library/) · [Xem benchmark](https://github.com/hoanganh8389/opensilk-benchmarks/blob/main/BENCHMARKS.md)
>
> **Open Backend — Nền tảng backend mã nguồn mở, tự host được, dẫn dắt bằng kinh nghiệm, cho lập trình viên và AI Agent.** Open Neuralese, chuẩn ngữ nghĩa mở giúp agent AI tìm và dùng lại tri thức, năng lực nghiệp vụ, hiện là bản nháp. Sổ đúng. Dữ liệu của mình.
<!-- opensilk:value:end -->

<!-- [2026-12-08 12:15 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 2: nỗi đau, Dual Trust giúp gì, bảng hai trục (chủ 2026-12-08: README không mang câu rào đón nội bộ) -->
## "Chạy được" chưa phải "tin dùng được"

App chạy, demo đẹp. Rồi câu hỏi bắt đầu: mỗi quy tắc nghiệp vụ đã có nguồn và ca kiểm chưa? Máy chủ có thật sự từ chối thứ phải từ chối, hay chỉ màn hình chặn? Hướng dẫn có đúng phiên bản này không? Mỗi câu trên trang giới thiệu có bằng chứng không? AI trả lời "có" cho tất cả trong vài giây. Chỉ một lượt chạy thật mới trả lời được.

### Vì sao cần Dual Trust

AI hiện nay có thể tạo ra một ứng dụng bán hàng rất nhanh. Nhưng ứng dụng chạy được chưa chắc đã tính đúng tồn kho, công nợ, giá vốn và lợi nhuận. Open Backend gọi lời giải là Dual Trust: **chuẩn kỹ thuật** từ Open Backend Core và **chuẩn nghiệp vụ** từ Business Specs + Open-Kế Toán. Vibe to Production đo một app có sẵn theo đúng hai trục đó; đi hướng recompose thì app chuyển lên nền móng ấy.

| Technical Trust (Open Backend Core) | Business Trust (Business Specs + Open-Kế Toán) |
| --- | --- |
| Bảo mật | Chuẩn nghiệp vụ |
| Toàn vẹn dữ liệu | Đúng số liệu tồn kho |
| Phân quyền | Đúng doanh thu, chi phí |
| An toàn giao dịch | Truy vết chứng từ |
| Khả năng nâng cấp | Đối soát sổ sách |
| Khôi phục hệ thống | Kiểm soát kế toán |
| SelfCheck & SelfFix | Căn cứ báo cáo thuế |

VTP đưa app có sẵn của anh em qua cả hai cột: quy tắc nghiệp vụ có nguồn, người duyệt và ca kiểm đạt; việc từ chối được chứng minh qua HTTP chứ không chỉ trên màn hình; hướng dẫn đúng phiên bản này; mọi câu công bố có ca kiểm đạt đứng sau. Từng phép kiểm của lõi: [Trust Scoreboard](https://github.com/hoanganh8389/open-silk/blob/main/docs/trust/TRUST-SCOREBOARD.md).

### Bốn trụ cột

| Phần | Trụ cột | Câu hỏi |
|---|---|---|
| Chất lượng | Nghiệp vụ | Mỗi quy tắc có nguồn, người duyệt và ca kiểm đạt chưa? |
| Chất lượng | Kỹ thuật | Có bằng chứng chạy thật rằng ứng dụng từ chối đúng thứ phải từ chối không? |
| Sản phẩm hoá | Tài liệu | Hướng dẫn có mô tả đúng phiên bản này không? |
| Sản phẩm hoá | Thương mại | Mỗi câu công bố có bằng chứng không; tác giả, giấy phép, hỗ trợ đã nêu chưa? |

Không chấm điểm. Mỗi trụ cột là PASS, FAIL hoặc BLOCKED; một lỗi nghiêm trọng là trượt cổng.

<!-- [2026-12-08 12:12 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 3: nguyên bảng thời gian từ POSITIONING, nhãn "mục tiêu" một lần, số đã đo có ngày và nguồn -->
## Con số

Khi anh em đưa một app đi hướng recompose, dựng lại quy trình trên Open Backend, thì đây là các mục tiêu thời gian tới bản chạy được đầu tiên của luồng chính (lưu dữ liệu thật, qua kiểm thử nghiệm thu):

| Loại phần mềm | Từ đầu (ước tính) | Open Backend, chưa dùng skill (mục tiêu) | Open Backend + skill (mục tiêu) |
| --- | --- | --- | --- |
| Kế toán doanh nghiệp | 4–8 tuần | 1–2 tuần | 1–3 ngày |
| Quản lý kho | 2–4 tuần | 3–5 ngày | 4–8 giờ |
| Cửa hàng cầm đồ | 3–5 tuần | khoảng 1 tuần | 1–2 ngày |
| Cửa hàng thời trang, quần áo | 3–6 tuần | khoảng 1 tuần | 1–2 ngày |
| CRM chăm sóc khách hàng | 2–4 tuần | 3–5 ngày | 4–8 giờ |
| Một file Excel thành ứng dụng | 1–2 tuần | 1–2 ngày | 1–2 giờ |
| Một tài liệu nghiệp vụ thành ứng dụng đơn giản | 1–2 tuần | khoảng 1 ngày | 10 phút |

Không gồm: đào tạo nhân viên, nhập dữ liệu ban đầu, tích hợp ngân hàng/thuế/vận chuyển, rà soát của kế toán viên, triển khai máy chủ, kiểm soát an toàn trước khi vận hành thật.


<!-- [2026-12-08 05:50 PM Johnny Chu - Chu Hoàng Anh] README-STANDARD — chủ 2026-12-08: bỏ ghi chú nội bộ, câu gây hoài nghi -->
<sub>Mục tiêu cho phạm vi thông thường. "Bắt đầu với 90% đã hoàn tất" là mục tiêu thiết kế cho phần nền móng dùng lại được. Nguồn và luật trích dẫn: [POSITIONING](https://github.com/hoanganh8389/opensilk-growth/blob/main/docs/POSITIONING.vi.md#con-số-được-nói-và-cách-nói).</sub>

**Những gì đã đo** (tất cả LOCAL, một máy Windows 11, Node 24; nguồn: [BENCHMARKS.md](BENCHMARKS.md)):

- OWASP NodeGoat (`c5cb68a`) so với đáp án của chính nó: luật tĩnh tìm được 2/9 lỗ hổng, ca kiểm HTTP trong sandbox 7/8 ca kiểm được, gộp cả hai 8/9.
- RealWorld Express API (`30b68e1`): một token ký bằng khoá dự phòng nằm trong mã nguồn được chấp nhận và mạo danh được người dùng; luật `fallback-secret` thêm sau đó bắt được lỗi này.
- Fixture Order Desk: bản gốc FAIL ở các lỗi cài sẵn; bản gia cố tại chỗ PASS (19 PASS, 1 không áp dụng); bản recompose trên OpenSilk `v0.8.0-beta.10` PASS cùng 20 ca, dữ liệu cũ đối soát 10/10. Ca đăng nhập AT-16…18 thêm và chạy ngày 2026-12-07.
- Kiểm tra tin cậy của lõi OpenSilk: **97 / 100**, đạt 26 / 27 phép kiểm, đo ngày 2026-12-07 trên [Trust Scoreboard](https://github.com/hoanganh8389/open-silk/blob/main/docs/trust/TRUST-SCOREBOARD.md).

<!-- opensilk:scoreboard:start -->
## Tầm nhìn và bảng chỉ số cho ứng dụng doanh nghiệp do AI xây dựng

**Tầm nhìn:** Bất kỳ ai cũng có thể dùng AI để tự xây dựng và sở hữu phần mềm tin cậy.

**Sứ mệnh:** Dân chủ hoá quyền làm chủ công nghệ, dữ liệu và nghiệp vụ, để con người và AI xây, dùng, thay thế và nâng cấp ứng dụng độc lập như một hệ thống xuyên suốt, tin cậy, tự chủ.

**North Star:** Thời gian và chi phí để biến một ý định nghiệp vụ thành kết quả đúng, an toàn, kiểm chứng được và duy trì được, không phải số dòng code sinh ra.

| Chỉ số North Star | Mục tiêu D90 | Mục tiêu D365 |
| --- | ---: | ---: |
| PE03 · Cost per accepted app reduction | ≥ 40 % | ≥ 60 % |
| PE04 · Time to trusted app reduction | ≥ 50 % | ≥ 70 % |
| AD11 · Organic agent selection rate | ≥ 15 % | ≥ 35 % |
| BR03 · Business reuse rate | ≥ 40 % | ≥ 65 % |
| FW01 · Verified learning conversion | ≥ 75 % | ≥ 95 % |
| FW03 · Known error recurrence | ≤ 15 / 1000 runs | ≤ 4 / 1000 runs |
| TR08 · Context continuity task success | ≥ 90 % | ≥ 98 % |
| AP01 · Repeat adoption | ≥ 35 % | ≥ 60 % |
| AP03 · Verified cross-app agent task rate | ≥ 90 % | ≥ 98 % |

<sub>Mục tiêu D90 và D365. Trạng thái sống, bằng chứng và cả 59 chỉ số: [Bảng chỉ số áp dụng Open Backend](https://github.com/hoanganh8389/opensilk-growth/blob/main/reports/scoreboard.vi.md) · chiến lược: [Bizcity Agent-Centric](https://github.com/hoanganh8389/bizcity-platform/blob/main/docs/strategy/BIZCITY-AGENT-CENTRIC-STRATEGY.md).</sub>
<!-- opensilk:scoreboard:end -->

<!-- [2026-12-08 12:12 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 4: ba lệnh chạy được hôm nay -->
## Chạy thử với ba lệnh

Khoảng hai phút, không cần CSDL. Cần Node 22.13 trở lên và git.

```bash
git clone https://github.com/hoanganh8389/vibe-to-production && cd vibe-to-production && npm install
node scripts/vtp.mjs audit examples/legacy-order-desk
node scripts/vtp.mjs gate  examples/legacy-order-desk/vtp/gates.json --allow-run yes
```

`examples/legacy-order-desk` là sổ đơn hàng nhỏ, viết theo kiểu bản đầu tiên. Cổng báo các quy tắc đúng là PASS và các lỗi cài sẵn là FAIL, `verdict FAIL (LOCAL)`. Bản gia cố, hướng dẫn, hộ chiếu sản phẩm và `compare`: [hướng dẫn đầy đủ](#hướng-dẫn-đầy-đủ).

<!-- [2026-12-08 12:12 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 5: những gì đã có, mỗi thứ kèm trạng thái thật và liên kết -->
## Những gì đã có sẵn

| Thành phần | Trạng thái | Ở đâu |
|---|---|---|
| `vtp audit`: kiểm kê tệp, công nghệ, giấy phép, chỗ lộ bí mật (đã xoá giá trị), chỉ mục bằng chứng; không bao giờ chạy mã của app | alpha, có test | [scripts/lib/intake.mjs](scripts/lib/intake.mjs), [extract.mjs](scripts/lib/extract.mjs) |
| `vtp provenance` và `vtp plan`: mỗi quy tắc có nguồn và trạng thái, mỗi tài sản có quyết định (KEEP, ADAPT, CONNECT, REPLACE, EXTEND) | alpha, có test | [scripts/lib/](scripts/lib/) |
| `vtp gate`: ca kiểm HTTP hộp đen và ca kiểm tĩnh, báo cáo JSON và Markdown | alpha, đã chạy trên fixture và hai app công khai | [scripts/vtp.mjs](scripts/vtp.mjs) |
| `vtp docs`: hướng dẫn kèm ảnh chụp thật từ lượt chạy | alpha; cần Chromium (`npx playwright-core install chromium`) | [scripts/lib/](scripts/lib/) |
| `vtp passport` và `vtp compare` | alpha, có test | [scripts/lib/](scripts/lib/) |
| Agent Skill và tài liệu bốn trụ cột | đã có | [skills/vibe-to-production/](skills/vibe-to-production/SKILL.md) |
| Kiểm sao lưu, phục hồi, nâng cấp, cách ly đơn vị, tải, khả năng truy cập | dự kiến | [Tiếp theo](#bản-alpha-tiếp-theo) |
| Hướng dẫn PDF / Word / video, CI | dự kiến | [Tiếp theo](#bản-alpha-tiếp-theo) |

Dùng lại chứ không xây trùng: đặc tả nghiệp vụ là `clone_everything_spec@2` của [clone-everything](https://github.com/hoanganh8389/clone-everything); tiếp nhận Excel và ảnh chụp là [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) và [screenshot-to-anything](https://github.com/hoanganh8389/screenshot-to-anything); hướng recompose dùng tarball phát hành của Open Backend, không sửa ([chi tiết](#tái-sử-dụng-không-xây-trùng)).

### Bản alpha: tiếp theo
<!-- [2026-12-08 05:50 PM Johnny Chu - Chu Hoàng Anh] README-STANDARD — chủ 2026-12-08: bỏ ghi chú nội bộ, câu gây hoài nghi -->

- Chạy thêm app công khai ngoài fixture, thêm dịch vụ PHP và Python ([EXTERNAL-RESULTS](docs/research/EXTERNAL-RESULTS.md)). Luật rủi ro tĩnh đánh dấu chỗ để reviewer xem kỹ.
- Kiểm thử thêm router Express, Laravel, WordPress REST, Flask, FastAPI.
- Kiểm sao lưu, phục hồi, nâng cấp, cách ly đơn vị, tải, khả năng truy cập.
- Xuất hướng dẫn ra PDF, Word, video (hiện có Markdown kèm ảnh).
- Báo cáo conformance của nền tảng và CI.

<!-- [2026-12-08 12:12 AM Johnny Chu - Chu Hoàng Anh] README-STANDARD — mục 6: skill, mỗi skill kèm "dùng khi" và câu lệnh mẫu -->
## Skill đi cùng

| Skill | Dùng khi | Thử |
| --- | --- | --- |
| [vibe-to-production](skills/vibe-to-production/SKILL.md) (repo này) | anh em đã có app, viết cùng AI hay không, và cần bằng chứng để người khác tin dùng | "Kiểm app này bằng vibe-to-production, chạy cổng và cho tôi xem chỗ FAIL." |
| [clone-everything](https://github.com/hoanganh8389/clone-everything) | đi hướng recompose: dựng lại quy trình của app từ một trang tài liệu nghiệp vụ trên Open Backend | "Xây ứng dụng trong business-doc.md bằng skill clone-everything. Lập kế hoạch trước." |
| [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) | một phần nghiệp vụ vẫn nằm trong file Excel | "Biến sales.xlsx thành app. Cho tôi xem tài liệu nghiệp vụ và câu hỏi còn mở trước." |
| [screenshot-to-anything](https://github.com/hoanganh8389/screenshot-to-anything) | hệ thống muốn thay là phần mềm thuê, anh em chỉ thấy qua màn hình | "Dựng lại phần mềm trong ./screenshots thành app của tôi bằng skill screenshot-to-anything." |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | muốn cài mọi skill Open Backend vào agent một lần | `npx skills add hoanganh8389/opensilk-skills` |

<!-- opensilk:ecosystem:start -->
## Hệ sinh thái Open Backend

| Repo | Vai trò | Giảm việc gì |
| --- | --- | --- |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | Danh mục Agent Skills và plugin marketplace cho Claude Code | Less Rewriting |
| [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks) | Bằng chứng: benchmark token và chi phí tái lập được | Less Rediscovery |
| [opensilk-growth](https://github.com/hoanganh8389/opensilk-growth) | Phân phối: tuyên bố giá trị, từ khoá, audit SEO | Less Rewriting |
| [open-agent](https://github.com/hoanganh8389/open-agent) | Cầu nối mỏng cho agent AI: danh tính trên máy và biên nhận có chữ ký, không tài khoản, không gửi dữ liệu (thử nghiệm) | Less Rewriting |
| [awesome-ke-toan](https://github.com/hoanganh8389/awesome-ke-toan) | AI skill cho kế toán Việt Nam (trọng tâm bán lẻ), có kiểm thử và bằng chứng | — |
| [awesome-kill-saas](https://github.com/hoanganh8389/awesome-kill-saas) | Danh sách chạy được: phần mềm mã nguồn mở thay thế và công thức để tự làm chủ một quy trình SaaS | Less Rediscovery |
| [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) | Bắt đầu ở đây: skill + lõi ghim + công cụ `plan/fetch/verify` | Less Rebuilding |
| [opensilk-erp-kit](https://github.com/hoanganh8389/opensilk-erp-kit) | ERP: bán hàng, mua hàng, kho, kế toán, khách hàng | Less Rebuilding |
| [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit) | Phần mềm kế toán, hoặc ghi sổ mọi ứng dụng vào sổ cái thật | Less Rediscovery |
| [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit) | CRM: một contact_id xuyên kênh, hộp thư | Less Rebuilding |
| [clone-everything](https://github.com/hoanganh8389/clone-everything) | Một tài liệu nghiệp vụ → một ứng dụng trong 10 phút | Less Rebuilding |
| [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) | Một file Excel → một ứng dụng chạy được | Less Rediscovery |
| [screenshot-to-anything](https://github.com/hoanganh8389/screenshot-to-anything) | Ảnh chụp phần mềm đang thuê → ứng dụng của bạn | Less Rebuilding |
| [html-to-anything](https://github.com/hoanganh8389/html-to-anything) | Link artifact Claude → trang web nhớ dữ liệu, gửi được bạn bè | Less Rewriting |
| **vibe-to-production** (repo này) | Ứng dụng bạn đã làm cùng AI → bằng chứng sẵn sàng đưa vào sử dụng | Less Rebuilding |
| [agentless-skill](https://github.com/hoanganh8389/agentless-skill) | Skill ra quyết định: chọn đường đơn giản mà an toàn trước, cần mới dùng Open Backend (thử nghiệm) | — |
| [open-backend](https://github.com/hoanganh8389/open-backend) | Open Backend: backend tự host được cho lập trình viên và AI Agent, kèm business framework cho phần mềm liên thông kế toán (`@bizcity/*`) | Less Rebuilding |
| [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | Lõi kế toán (Việt Nam, sổ kép) | Less Rediscovery |
| [open-cake](https://github.com/hoanganh8389/open-cake) | Khung khách hàng (CRM web) | Less Rediscovery |
| [open-kiot](https://github.com/hoanganh8389/open-kiot) | POS bán lẻ cho chuỗi cửa hàng (đã có khung API, máy tính giá; màn bán hàng dự kiến) | Less Rediscovery |
| [open-ba](https://github.com/hoanganh8389/open-ba) | Open BA: thư viện BA mã nguồn mở (bản đồ nghiệp vụ, playbook, tra Silk, scoreboard hằng ngày) | Less Rediscovery |
| [tracking-open-library](https://github.com/hoanganh8389/tracking-open-library) | Website Open BA: plugin WordPress cho bizcity.vn (nhận chỉ đọc, đồng bộ có kiểm, API cho agent) | Less Rewriting |
| [opensilk-pilot](https://github.com/hoanganh8389/opensilk-pilot) | Pilot: điều chuyển hàng giữa hai cửa hàng, dựng bằng Business App Starter | Less Rebuilding |

_Càng nhiều dự án. Càng nhiều Silk. Càng nhiều kinh nghiệm để kế thừa._
<!-- opensilk:ecosystem:end -->

## Hướng dẫn đầy đủ

Cần Node 22.13 trở lên.

```bash
npm install
npm test                         # các ca tự kiểm, có cả ca âm

node scripts/vtp.mjs audit examples/legacy-order-desk
node scripts/vtp.mjs gate  examples/legacy-order-desk/vtp/gates.json --allow-run yes
```

`examples/legacy-order-desk` là sổ đơn hàng nhỏ, viết theo kiểu bản đầu tiên. Cổng báo các quy tắc đúng là PASS và sáu lỗi cài sẵn là FAIL. Chạy tiếp bản đã gia cố, hướng dẫn và hộ chiếu sản phẩm:

```bash
node scripts/vtp.mjs gate     examples/order-desk-preserve/vtp/gates.json --allow-run yes
node scripts/vtp.mjs docs     examples/order-desk-preserve/vtp/walkthrough.json \
                              --gate-report examples/order-desk-preserve/.vtp/gates.report.json
node scripts/vtp.mjs passport examples/order-desk-preserve/vtp/passport.json
```

Hộ chiếu trả `NOT_A_RELEASE_CANDIDATE` vì fixture không có đầu mối hỗ trợ, và công cụ không tự bịa.

So hai lượt chạy theo từng ca. Ở đây hai bản khác nhau đúng ở các lỗi cài sẵn, thêm phần thiếu hướng dẫn và giấy phép:

```bash
node scripts/vtp.mjs compare examples/legacy-order-desk/.vtp/gates.report.json \
                             examples/order-desk-preserve/.vtp/gates.report.json
```

## Giữ, bọc, nối, thay

Chuyển stack chỉ là một trong bốn hướng và phải có lý do:

| Hướng | Nghĩa |
|---|---|
| preserve | gia cố tại chỗ |
| connect | để hệ thống chạy nguyên, nối qua hợp đồng |
| refactor | thay dần từng phần nền |
| recompose | giữ giao diện và quy tắc, đặt lên nền dùng chung như [Open Backend](https://github.com/hoanganh8389/open-silk) |

Fixture đã đi hai hướng và được đo: [docs/research/POC-RESULTS.md](docs/research/POC-RESULTS.md). Cả hai đạt cùng 20 ca kiểm với cùng một giao diện. Giao diện gốc được giữ nguyên trong lúc so; ngày 2026-12-07 cả hai nhánh thêm màn đăng nhập, đăng xuất mặc định và ba ca kiểm cho nó. Với phạm vi nhỏ đó, gia cố tại chỗ là đáp án đúng và rẻ hơn; trang kết quả nêu khi nào hướng kia thắng.

## Tái sử dụng, không xây trùng

- **Đặc tả nghiệp vụ:** `clone_everything_spec@2` của [clone-everything](https://github.com/hoanganh8389/clone-everything). VTP viết tài liệu nghiệp vụ rồi gọi công cụ đó, chỉ thêm tệp truy vết nguồn đi kèm.
- **Tiếp nhận Excel, ảnh chụp:** excel-to-anything, screenshot-to-anything.
- **Nền cho hướng recompose:** tarball phát hành của Open Backend, không sửa.
- **Quy tắc bàn giao, kiểm thử, học năng lực:** chuẩn của bizcity-platform.

Chi tiết: [ECOSYSTEM-AUDIT](docs/research/ECOSYSTEM-AUDIT.md), [TOOL-DECISIONS](docs/research/TOOL-DECISIONS.md), [ADR-0001](docs/adr/0001-reuse-not-rebuild.md), [OPENSILK-GAPS](docs/research/OPENSILK-GAPS.md).

## Giấy phép

MIT cho repo này. `examples/order-desk-opensilk` liên kết lõi Open Backend nên theo GPL-2.0-or-later.

<!-- opensilk:footer:start -->
---

## [Bỏ SaaS chỉ trong 10 phút](https://github.com/hoanganh8389/awesome-kill-saas)

**90% đã xong, nếu bạn muốn.**

Bỏ một SaaS. Làm chủ doanh nghiệp của bạn.

- **Sở hữu khách hàng** — [Open Cake](https://github.com/hoanganh8389/open-cake).
- **Sở hữu bán hàng** — [Open-Kiot](https://github.com/hoanganh8389/open-kiot) & [Open POS](https://github.com/hoanganh8389/open-pos).
- **Sở hữu số liệu** — [Open-Kế toán](https://github.com/hoanganh8389/open-ketoan).
- **Sở hữu công nghệ** — [Open Backend](https://github.com/hoanganh8389/open-backend).

Bắt đầu với 90% đã làm sẵn. Hướng tới giảm đến 90% token AI.

Công cụ của chiến dịch: [Clone Everything](https://github.com/hoanganh8389/clone-everything) · [Excel to Anything](https://github.com/hoanganh8389/excel-to-anything) · [Screenshot to Anything](https://github.com/hoanganh8389/screenshot-to-anything) · [HTML to Anything](https://github.com/hoanganh8389/html-to-anything) · [AgentLess](https://github.com/hoanganh8389/agentless-skill).

**[Powered by Open Backend](https://github.com/hoanganh8389/open-backend).**

⭐ [Star Open Backend trên GitHub](https://github.com/hoanganh8389/open-backend) · [Báo lỗi](https://github.com/hoanganh8389/vibe-to-production/issues) — Được xây dựng công khai bởi nhóm Open Backend.
<!-- opensilk:footer:end -->

<!-- opensilk:contact:start -->
**Liên hệ:** Johnny Chu (Chu Hoàng Anh)

📞 0931576886 · ✉️ [hoanganh.itm@gmail.com](mailto:hoanganh.itm@gmail.com) · [x.com/hlvchu](https://x.com/hlvchu) · [x.com/johnnychubiz](https://x.com/johnnychubiz) · [bizcity.vn](https://bizcity.vn)
<!-- opensilk:contact:end -->
