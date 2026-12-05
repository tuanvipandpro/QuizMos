import { STUDY_ROADMAP_MESSAGES } from './studyRoadmapMessages.js';
import { SPACED_REVISION_MESSAGES } from './spacedRevisionMessages.js';
import { CERTIFICATION_OUTCOME_MESSAGES } from './certificationOutcomeMessages.js';
import { QUESTION_REPORT_MESSAGES } from './questionReportMessages.js';

import { discussionMessages } from './discussionMessages.js';
export const vi = {
  'Case study: {title}': 'Tình huống: {title}',
  'Aligned all 120 AB-100 questions with the Study export and restored case studies, dropdowns and drag-and-drop questions.':
    'Cập nhật 120 câu AB-100 theo bản Study, trình bày lại các tình huống và khôi phục câu hỏi danh sách chọn, kéo-thả.',
  'Offline update available': 'Có bản cập nhật ngoại tuyến',
  'Available offline': 'Có thể học ngoại tuyến',
  'Update download': 'Cập nhật bản tải',
  'Download for offline practice': 'Tải để luyện ngoại tuyến',
  'Remove download': 'Xóa bản tải',
  'Downloading illustrations: {count}/{total}': 'Đang tải hình: {count}/{total}',
  'Offline. Downloaded banks support Practice. AI and cloud features require a connection.':
    'Đang ngoại tuyến. Bạn có thể luyện tập với đề đã tải. AI và tính năng đám mây cần kết nối mạng.',
  'Download failed. Check your connection and retry.':
    'Tải thất bại. Kiểm tra kết nối rồi thử lại.',
  'Download changed in another tab. Try again.': 'Bản tải đã thay đổi trong tab khác. Hãy thử lại.',
  'Offline storage is full. Remove a downloaded bank.':
    'Bộ nhớ ngoại tuyến đã đầy. Hãy xóa một đề đã tải.',
  'Could not save the offline bank.': 'Không thể lưu đề ngoại tuyến.',
  'This bank exceeds the offline size limit.': 'Đề vượt giới hạn dung lượng ngoại tuyến.',
  'A new version is available. Reopen QuizMos before downloading.':
    'Có phiên bản mới. Mở lại QuizMos trước khi tải.',
  'Unsupported offline illustration.': 'Không thể lưu hình minh họa ngoại tuyến.',
  'Offline downloads are unavailable.': 'Thiết bị hiện không thể tải đề ngoại tuyến.',
  'Offline setup did not finish. Retry the download.':
    'Thiết lập ngoại tuyến chưa hoàn tất. Hãy thử tải lại.',
  ...QUESTION_REPORT_MESSAGES,
  ...CERTIFICATION_OUTCOME_MESSAGES,
  ...SPACED_REVISION_MESSAGES,
  ...STUDY_ROADMAP_MESSAGES,
  ...discussionMessages,
  '{count} questions available for short Practice. Notes and full-bank sessions are kept.':
    'Có {count} câu cho luyện tập ngắn. Ghi chú và các lượt luyện toàn bộ bank được giữ nguyên.',
  'Notebook revision is untimed Practice. Each question keeps its original source.':
    'Ôn tập từ sổ là luyện tập không tính giờ. Mỗi câu giữ nguyên nguồn gốc.',
  'Raw accuracy': 'Tỷ lệ trả lời đúng',
  'No eligible questions are available for this session.':
    'Chưa có câu hỏi hợp lệ cho bài luyện này.',
  'Practice size': 'Số câu luyện tập',
  'Short Practice is random, untimed and saved separately from full-bank answers and checkpoints.':
    'Luyện tập ngắn chọn câu ngẫu nhiên, không tính giờ và lưu riêng với đáp án, vị trí của toàn bộ bank.',
  'Not enough eligible questions. Choose a smaller training session.':
    'Không đủ câu hỏi hợp lệ. Hãy chọn bài luyện có ít câu hơn.',
  'The saved subset is no longer compatible. Start a new practice session.':
    'Bộ câu đã lưu không còn tương thích. Hãy bắt đầu lượt luyện tập mới.',
  'This certification format is unverified or retired. Choose custom training.':
    'Format chứng chỉ chưa xác minh hoặc đã ngừng thi. Hãy chọn luyện tập tùy chỉnh.',
  'Enter a valid whole-number question count and time limit.':
    'Nhập số câu và thời gian là số nguyên dương hợp lệ.',
  'Certification reference': 'Thông tin tham chiếu chứng chỉ',
  'Published question count': 'Số câu được công bố',
  Unverified: 'Chưa xác minh',
  'Answering time': 'Thời gian làm bài',
  'Seat time is {count} minutes; the answering timer excludes check-in.':
    'Tổng thời gian tại điểm thi là {count} phút; đồng hồ làm bài không tính thủ tục vào thi.',
  'Official scaled threshold: {threshold}/{maximum}. Raw accuracy cannot be converted to this score.':
    'Ngưỡng điểm quy đổi chính thức: {threshold}/{maximum}. Không thể quy đổi tỷ lệ đúng sang điểm này.',
  'Official points threshold: {threshold}/{maximum}. This bank does not implement official question weights.':
    'Ngưỡng điểm chính thức: {threshold}/{maximum}. Bank này chưa áp dụng trọng số câu hỏi chính thức.',
  'The provider does not disclose a numeric passing threshold.':
    'Nhà cung cấp không công bố ngưỡng điểm đạt cụ thể.',
  'The official scoring version is unverified for this bank.':
    'Chưa xác minh phiên bản chấm điểm chính thức cho bank này.',
  'Reviewed {date}. Initial standard exam only; renewal, beta and accommodations are separate.':
    'Đối chiếu ngày {date}. Chỉ áp dụng bài thi tiêu chuẩn lần đầu; gia hạn, beta và hỗ trợ đặc biệt là các trường hợp riêng.',
  'Official source {number}': 'Nguồn chính thức {number}',
  'Session format': 'Dạng bài luyện',
  'Certification format': 'Format chứng chỉ',
  'Custom timed training': 'Luyện tập có giờ tùy chỉnh',
  'Some certification facts are unverified. This session is custom training.':
    'Một số thông tin chứng chỉ chưa xác minh. Bài này là luyện tập tùy chỉnh.',
  'Format practice only. Random selection does not reproduce official domains, labs, case studies or unscored questions. Extra time is not inferred from your language.':
    'Chỉ mô phỏng hình thức. Chọn câu ngẫu nhiên không tái hiện các lĩnh vực, lab, case study hay câu không tính điểm chính thức. Không tự thêm giờ dựa vào ngôn ngữ.',
  'Choose {min}–{max} questions within the published range. Answering time is fixed.':
    'Chọn {min}–{max} câu trong phạm vi công bố. Thời gian làm bài cố định.',
  'All {count} eligible questions': 'Tất cả {count} câu hợp lệ',
  'No eligible questions': 'Không có câu hợp lệ',
  'This quiz uses all eligible questions because presets start at {count}.':
    'Quiz này dùng toàn bộ câu hợp lệ vì các mốc chọn sẵn bắt đầu từ {count} câu.',
  'Larger presets require more eligible questions.': 'Mốc lớn hơn cần thêm câu hỏi hợp lệ.',
  '{count} eligible; {excluded} excluded because answers or certification formats are incompatible.':
    '{count} câu hợp lệ; loại {excluded} câu do đáp án hoặc dạng câu không tương thích.',
  '{count} eligible; {excluded} excluded because questions are retired or incompatible.':
    '{count} câu hợp lệ; loại {excluded} câu đã ngừng sử dụng hoặc không tương thích.',
  'Learning mode is custom training with feedback, even when it uses the certification count and time.':
    'Chế độ Học là luyện tập tùy chỉnh có phản hồi, kể cả khi dùng số câu và thời gian của chứng chỉ.',
  'QuizMos benchmark met': 'Đạt mốc luyện tập QuizMos',
  'QuizMos benchmark not met': 'Chưa đạt mốc luyện tập QuizMos',
  'QuizMos study benchmark: more than 80% raw accuracy. This is not an official certification result.':
    'Mốc luyện tập QuizMos: tỷ lệ đúng trên 80%. Đây không phải kết quả chứng chỉ chính thức.',
  'PAA certification also requires a separate hands-on lab stage.':
    'Chứng chỉ PAA còn yêu cầu giai đoạn lab thực hành riêng.',
  'Official case-study and domain coverage is not reproduced by random question selection.':
    'Chọn câu ngẫu nhiên không tái hiện case study và phân bố lĩnh vực chính thức.',
  'This bank remains DVA-C02. Its announced last delivery date is 30 November 2026.':
    'Bank này vẫn là DVA-C02. Ngày thi cuối được công bố là 30/11/2026.',
  'The bank syllabus version is unverified. CT-AI v1 and v2 have different point thresholds.':
    'Chưa xác minh phiên bản syllabus của bank. CT-AI v1 và v2 có ngưỡng điểm khác nhau.',
  'PDF generation timed out. Try again on a device with more available resources.':
    'Tạo PDF quá thời gian cho phép. Hãy thử lại trên thiết bị có nhiều tài nguyên hơn.',
  'Generated on this device. Up to 1,000 questions and 500 images; inaccessible or large images can prevent export.':
    'Tạo file ngay trên thiết bị này. Tối đa 1.000 câu và 500 ảnh; ảnh lớn hoặc không truy cập được có thể làm xuất file thất bại.',
  'Export PDF': 'Xuất PDF',
  'Questions and answers': 'Câu hỏi và đáp án',
  'Answer key': 'Đáp án',
  'Answer unavailable in the supplied quiz.':
    'Quiz được cung cấp chưa có đáp án hợp lệ cho câu này.',
  'Export the entire quiz with questions and an answer key. Explanations and private notes are not included.':
    'Xuất toàn bộ quiz gồm câu hỏi và đáp án. Không kèm giải thích hoặc ghi chú riêng.',
  'Preparing quiz images…': 'Đang chuẩn bị hình ảnh…',
  'Generating PDF…': 'Đang tạo PDF…',
  'PDF download started.': 'Đã bắt đầu tải PDF.',
  'PDF export cancelled.': 'Đã hủy xuất PDF.',
  'Download PDF': 'Tải PDF',
  'Retry PDF export': 'Thử xuất PDF lại',
  'This quiz is not available for PDF export.': 'Quiz này không được phép xuất PDF.',
  'This quiz contains invalid content and cannot be exported.':
    'Quiz có nội dung không hợp lệ nên chưa thể xuất PDF.',
  'This quiz exceeds the PDF export limits.': 'Quiz vượt giới hạn xử lý PDF.',
  'An image could not be embedded. Check image access and try again. No PDF was downloaded.':
    'Không thể đưa một hình ảnh vào PDF. Kiểm tra quyền truy cập ảnh rồi thử lại. Chưa tải file nào.',
  'Quiz images exceed the PDF image limits. No PDF was downloaded.':
    'Hình ảnh vượt giới hạn PDF. Chưa tải file nào.',
  'Could not generate the PDF. Please try again.': 'Chưa thể tạo PDF. Vui lòng thử lại.',
  Home: 'Trang chủ',
  'Navigation and preferences': 'Điều hướng và tùy chọn',
  Navigate: 'Điều hướng',
  Menu: 'Menu',
  'Notebook sync for this result has not been confirmed. Use Refresh and retry to capture it explicitly.':
    'Chưa có xác nhận đồng bộ sổ ôn tập cho kết quả này. Chọn Làm mới và thử lại nếu bạn muốn đồng bộ kết quả.',
  'This question reference is too large for notebook storage. You can continue studying it.':
    'Thông tin định danh câu hỏi này vượt giới hạn lưu trữ sổ ôn tập. Bạn vẫn có thể tiếp tục học câu này.',
  '{count} active filters': '{count} bộ lọc đang bật',
  'Start a new practice session to synchronize future answers with your notebook.':
    'Bắt đầu lượt luyện tập mới để đồng bộ các đáp án tiếp theo vào sổ ôn tập.',
  'Read full note': 'Đọc toàn bộ ghi chú',
  'Collapse note': 'Thu gọn ghi chú',
  'Study notebook': 'Sổ ôn tập',
  'Your mistakes, review progress, bookmarks and private notes.':
    'Câu sai, tiến độ ôn lại, câu đã đánh dấu và ghi chú riêng của bạn.',
  'Question notebook': 'Sổ ôn tập của câu hỏi',
  'Bookmarks and notes are separate from Save position and Exam Flag.':
    'Đánh dấu và ghi chú độc lập với Lưu vị trí và Cờ trong bài thi.',
  'Loading notebook entry…': 'Đang tải mục ôn tập…',
  'Mistake reviewed correctly': 'Câu sai đã ôn đúng',
  'Mistake to review': 'Câu sai cần ôn lại',
  'Bookmark this question': 'Đánh dấu câu hỏi này',
  'Private note': 'Ghi chú riêng',
  'Plain text, up to 2,000 characters and 8,000 UTF-8 bytes. Your note is not sent to AI.':
    'Văn bản thuần, tối đa 2.000 ký tự và 8.000 byte UTF-8. Ghi chú không được gửi cho AI.',
  'Tab recovery is unavailable. Keep this editor open to avoid losing unsaved text.':
    'Không thể khôi phục trong tab. Hãy giữ cửa sổ này mở để tránh mất nội dung chưa lưu.',
  'Latest saved note': 'Ghi chú đã lưu mới nhất',
  'Saving notebook entry…': 'Đang lưu mục ôn tập…',
  'Not synchronized yet': 'Chưa đồng bộ',
  'Notebook entry loaded': 'Đã tải mục ôn tập',
  'Save note': 'Lưu ghi chú',
  'Retry original save': 'Thử lại lệnh lưu cũ',
  'Refresh this notebook entry?': 'Làm mới mục ôn tập này?',
  'Your text is kept. Read the latest saved state, then choose Save note to apply your edit.':
    'Nội dung đang nhập được giữ lại. Xem trạng thái mới nhất rồi chọn Lưu ghi chú để áp dụng thay đổi.',
  'Refresh entry': 'Làm mới mục',
  'Remove this notebook entry?': 'Xóa mục ôn tập này?',
  'This removes its mistake, bookmark and note. Your answers and saved position are kept.':
    'Thao tác này xóa câu sai, đánh dấu và ghi chú của mục. Đáp án và vị trí đã lưu vẫn được giữ.',
  'Remove entry': 'Xóa mục',
  'Keep your note draft and close?': 'Giữ bản nháp ghi chú và đóng?',
  'Unsaved text stays in this account and tab. It is not synchronized yet.':
    'Nội dung chưa lưu được giữ cho tài khoản này trong tab này và chưa được đồng bộ.',
  'Close editor': 'Đóng cửa sổ ghi chú',
  'Keep editing': 'Tiếp tục chỉnh sửa',
  'Sign in for bookmarks and notes': 'Đăng nhập để đánh dấu và ghi chú',
  'Bookmark and note': 'Đánh dấu và ghi chú',
  'Save this quiz to your account before adding notebook entries.':
    'Lưu quiz vào tài khoản trước khi thêm vào sổ ôn tập.',
  'Refresh notebook': 'Làm mới sổ ôn tập',
  'Notebook filters': 'Bộ lọc sổ ôn tập',
  'Quiz bank': 'Bộ câu hỏi',
  'All quiz banks': 'Tất cả bộ câu hỏi',
  'Mistakes only': 'Chỉ câu sai',
  'Bookmarks only': 'Chỉ câu đã đánh dấu',
  'Review status': 'Trạng thái ôn lại',
  'All review states': 'Mọi trạng thái ôn lại',
  'To review': 'Cần ôn lại',
  'Reviewed correctly': 'Đã ôn đúng',
  'Your notebook changed. Refresh the list before selecting more questions.':
    'Sổ ôn tập đã thay đổi. Làm mới danh sách trước khi chọn thêm câu hỏi.',
  '{count} of {limit} notebook entries': '{count} / {limit} mục ôn tập',
  '{count} questions selected': 'Đã chọn {count} câu hỏi',
  'Study selected questions': 'Ôn các câu đã chọn',
  'Clear selection': 'Bỏ chọn tất cả',
  'Loading notebook…': 'Đang tải sổ ôn tập…',
  'No entries match these filters.': 'Không có mục khớp với các bộ lọc này.',
  'Your notebook is empty. Add a bookmark, a note or complete a practice answer.':
    'Sổ ôn tập chưa có mục nào. Hãy đánh dấu, ghi chú hoặc hoàn thành một câu luyện tập.',
  'Unavailable quiz': 'Quiz không còn khả dụng',
  'Private quiz': 'Quiz riêng',
  'Select question {id} from {quiz}': 'Chọn câu {id} trong {quiz}',
  'Question {id}': 'Câu {id}',
  Bookmarked: 'Đã đánh dấu',
  'Note only': 'Chỉ có ghi chú',
  'Checking source…': 'Đang kiểm tra nguồn…',
  'Edit notebook entry': 'Sửa mục ôn tập',
  'Page {number}': 'Trang {number}',
  'Checking selected sources…': 'Đang kiểm tra các nguồn đã chọn…',
  'Back to notebook': 'Về sổ ôn tập',
  '{count} selected questions are unavailable and excluded.':
    'Đã loại {count} câu đã chọn do nguồn không còn khả dụng.',
  'Notebook revision': 'Ôn tập từ sổ',
  'No current questions are available in this selection. Your notes are kept.':
    'Không có câu hỏi hiện hành trong nhóm đã chọn. Ghi chú của bạn vẫn được giữ.',
  'Study notebook is not enabled yet.': 'Sổ ôn tập chưa được bật.',
  'Sign in to use your private study notebook.': 'Đăng nhập để dùng sổ ôn tập riêng.',
  'Notebook access was denied. Check your account and retry.':
    'Không có quyền truy cập sổ ôn tập. Kiểm tra tài khoản rồi thử lại.',
  'Could not reach your notebook. Check your connection and retry.':
    'Không thể kết nối sổ ôn tập. Kiểm tra kết nối rồi thử lại.',
  'This entry changed in another tab or device. Your text is kept. Refresh, compare and save again.':
    'Mục này đã đổi ở tab hoặc thiết bị khác. Nội dung đang nhập được giữ lại. Hãy làm mới, đối chiếu rồi lưu lại.',
  'Your notebook has reached 500 entries. Remove an entry before adding another.':
    'Sổ ôn tập đã đạt 500 mục. Xóa một mục trước khi thêm mục mới.',
  'Shorten the note to 2,000 characters and 8,000 UTF-8 bytes. The entry must fit its storage limit.':
    'Rút gọn ghi chú còn tối đa 2.000 ký tự và 8.000 byte UTF-8. Mục phải nằm trong giới hạn lưu trữ.',
  'Tab storage is unavailable. Your text stays here while this page is open.':
    'Không thể lưu trong tab. Nội dung đang nhập vẫn được giữ khi trang này còn mở.',
  'The source changed. Your existing notebook entry is kept.':
    'Nguồn đã thay đổi. Mục ôn tập hiện có của bạn vẫn được giữ.',
  'This revision selection is not available in this account and tab. Select questions again.':
    'Nhóm ôn tập không có trong tài khoản và tab này. Hãy chọn lại câu hỏi.',
  'Notebook data could not be validated. Refresh and retry.':
    'Không thể xác thực dữ liệu sổ ôn tập. Hãy làm mới rồi thử lại.',
  'Wait for the pending operation, or resolve its error before saving again.':
    'Đợi thao tác đang chờ hoặc xử lý lỗi của thao tác đó trước khi lưu lại.',
  'Ready to study': 'Sẵn sàng ôn tập',
  'Source unavailable': 'Nguồn không còn khả dụng',
  'Source changed': 'Nguồn đã thay đổi',
  'Private quiz replaced': 'Quiz riêng đã được thay thế',
  'Source could not be checked': 'Chưa kiểm tra được nguồn',
  'Updating study notebook…': 'Đang cập nhật sổ ôn tập…',
  'Study notebook synchronized': 'Sổ ôn tập đã đồng bộ',
  'Some notebook updates are not synchronized. Your answers are kept.':
    'Một số cập nhật sổ ôn tập chưa đồng bộ. Đáp án của bạn vẫn được giữ.',
  'Newer notebook changes were preserved. Refresh before retrying.':
    'Đã giữ các thay đổi mới hơn trong sổ ôn tập. Hãy làm mới trước khi thử lại.',
  'Tab recovery storage is unavailable. Free space or enable storage, then retry.':
    'Không thể lưu dữ liệu khôi phục trong tab. Hãy giải phóng dung lượng hoặc bật lưu trữ rồi thử lại.',
  'Check your connection and access, then retry the original updates.':
    'Kiểm tra kết nối và quyền truy cập rồi thử lại cập nhật cũ.',
  'Retry notebook updates': 'Thử đồng bộ sổ ôn tập lại',
  'Refresh failed notebook updates?': 'Làm mới các cập nhật sổ ôn tập bị lỗi?',
  'This reads the latest state and may recreate entries you removed. Successful updates are kept.':
    'Thao tác này đọc trạng thái mới nhất và có thể tạo lại mục bạn đã xóa. Các cập nhật thành công được giữ nguyên.',
  'Refresh and retry': 'Làm mới và thử lại',
  'Added 75 Professional Agentic Architect (PAA) practice questions, including 7 multiple-answer questions.':
    'Bổ sung 75 câu luyện tập Professional Agentic Architect (PAA), gồm 7 câu nhiều đáp án.',
  'Refresh quizzes': 'Làm mới danh sách quiz',
  'Could not refresh quizzes. Check your connection and try again.':
    'Chưa thể làm mới danh sách quiz. Kiểm tra kết nối rồi thử lại.',
  'Close quiz updates': 'Đóng cập nhật quiz',
  'View all updates': 'Xem tất cả cập nhật',
  '{count} new quiz updates': '{count} cập nhật quiz mới',
  'Added 98 GH-600 practice questions, including 19 drag-and-drop questions.':
    'Bổ sung 98 câu luyện tập GH-600, gồm 19 câu kéo thả.',
  Intermediate: 'Trung cấp',
  Profile: 'Hồ sơ',
  'Your account and QuizMos settings.': 'Tài khoản và cài đặt QuizMos của bạn.',
  'Loading account…': 'Đang tải tài khoản…',
  'Sign in to view your profile': 'Đăng nhập để xem hồ sơ',
  'Use your Google account to view your profile and manage your quizzes.':
    'Dùng tài khoản Google để xem hồ sơ và quản lý quiz của bạn.',
  'Google account': 'Tài khoản Google',
  'Identity is provided by Google and is read-only here.':
    'Thông tin do Google cung cấp và chỉ được xem tại đây.',
  Name: 'Tên',
  Email: 'Email',
  'Not provided': 'Chưa cung cấp',
  'Manage quizzes': 'Quản lý quiz',
  'QuizMos settings': 'Cài đặt QuizMos',
  'Language and theme are saved on this device. They do not change your Google account or sync between devices.':
    'Ngôn ngữ và giao diện được lưu trên thiết bị này. Các cài đặt không thay đổi tài khoản Google và không đồng bộ giữa các thiết bị.',
  Theme: 'Giao diện',
  Light: 'Sáng',
  Dark: 'Tối',
  'Quiz updates': 'Cập nhật quiz',
  'Reviewed additions and changes to the public quiz banks. Dates refer to bank content changes.':
    'Các bổ sung và thay đổi đã được rà soát trong thư viện quiz công khai. Ngày hiển thị là ngày thay đổi nội dung bộ câu hỏi.',
  'No reviewed quiz updates yet. Explore the Quiz Bank while new changes are reviewed.':
    'Chưa có cập nhật quiz đã được rà soát. Hãy khám phá thư viện quiz trong khi các thay đổi mới được kiểm tra.',
  'Added 24 AB-100 questions and a certification prerequisite note.':
    'Bổ sung 24 câu AB-100 và ghi chú điều kiện nhận chứng chỉ.',
  'Added 52 AI-103 questions, including illustrated and interactive items.':
    'Bổ sung 52 câu AI-103, gồm câu có hình minh họa và câu tương tác.',
  'Added 101 DP-800 practice questions, including dropdown and drag-and-drop items.':
    'Bổ sung 101 câu luyện tập DP-800, gồm câu chọn từ danh sách và kéo thả.',
  Added: 'Đã thêm',
  'AB-100 certification prerequisite': 'Điều kiện nhận chứng chỉ AB-100',
  'To earn the Expert certification, pass AB-100 and earn at least one of these Associate certifications.':
    'Để nhận chứng chỉ Expert, cần đỗ kỳ thi AB-100 và có ít nhất một chứng chỉ Associate trong danh sách sau.',
  Updated: 'Đã cập nhật',
  'Reviewed source': 'Nguồn đã rà soát',
  'Open quiz': 'Mở quiz',
  'Added 36 questions, bringing this bank to 276. Restored missing question context, including the payment acceptance-criteria scenario.':
    'Bổ sung 36 câu hỏi, nâng tổng số lên 276. Khôi phục ngữ cảnh còn thiếu, bao gồm tình huống về tiêu chí chấp nhận thanh toán.',
  'Generate AI explanation': 'Tạo giải thích AI',
  'No explanation is included with this question.': 'Câu hỏi này chưa có giải thích kèm theo.',
  'Generate AI help when you need more explanation.':
    'Tạo lời giải AI khi bạn cần được giải thích thêm.',
  Prev: 'Trước',
  Next: 'Tiếp',
  'Open your banking app': 'Mở app ngân hàng của bạn',
  'Scan the QR or copy the transfer details': 'Quét QR hoặc sao chép thông tin chuyển khoản',
  'Check the recipient and choose your amount': 'Kiểm tra người nhận và chọn số tiền',
  'Explore the catalog': 'Khám phá thư viện',
  'Quiz banks to explore': 'Bộ câu hỏi để khám phá',
  'Certification providers': 'Nhà cung cấp chứng chỉ',
  'Find a familiar topic. Discover your next challenge.':
    'Bắt đầu với chủ đề quen thuộc. Tìm thử thách tiếp theo.',
  'A few questions, whenever you have a moment.': 'Vài câu hỏi, mỗi khi bạn có chút thời gian.',
  'A focused session with a clear finish line.': 'Một buổi học tập trung với đích đến rõ ràng.',
  'The bigger picture behind individual answers.': 'Bức tranh tổng thể đằng sau từng đáp án.',
  'A simple rhythm for your next session': 'Một nhịp học đơn giản cho buổi tiếp theo',
  'Choose a bank': 'Chọn bộ câu hỏi',
  'Try the questions': 'Thử sức với câu hỏi',
  'Review and repeat': 'Ôn lại và luyện tiếp',
  'Practice & mock exams': 'Luyện tập & thi mô phỏng',
  'More paths in the quiz bank': 'Thêm nhiều hướng học trong thư viện',
  'You do not need to know everything today. Choose one topic, take a first step, and build from there.':
    'Bạn không cần biết mọi thứ ngay hôm nay. Chọn một chủ đề, bắt đầu một bước nhỏ và tiến bộ từ đó.',
  'Start without an account': 'Bắt đầu không cần tài khoản',
  'Switch between EN and VN': 'Chuyển đổi giao diện EN/VN',
  'Buy us a coffee': 'Mời một ly cà phê',
  'BREW A LITTLE MORE POSSIBILITY': 'THÊM MỘT CHÚT CẢM HỨNG CHO HÀNH TRÌNH',
  'Buy QuizMos a coffee.': 'Mời QuizMos một ly cà phê.',
  'If QuizMos makes your study sessions a little easier, a coffee-sized contribution is a lovely way to support its continued development.':
    'Nếu QuizMos giúp buổi học của bạn dễ dàng hơn một chút, mời một ly cà phê là cách nhẹ nhàng để ủng hộ dự án tiếp tục phát triển.',
  'A small gesture. A little more motivation.': 'Một chút quan tâm. Thêm nhiều động lực.',
  'One coffee, a little encouragement': 'Một ly cà phê, một lời động viên',
  'A coffee for the next chapter.': 'Ly cà phê cho chặng đường tiếp theo.',
  'Make it your kind of coffee.': 'Một ly cà phê theo cách của bạn.',
  'Any amount is welcome. Choose it in your banking app; this QR has no fixed amount.':
    'Mọi sự ủng hộ đều đáng quý. Bạn tự chọn số tiền trong app ngân hàng; QR này không cố định số tiền.',
  Donate: 'Ủng hộ',
  Introduction: 'Giới thiệu',
  'How it works': 'Cách học',
  'Featured banks': 'Bộ câu hỏi nổi bật',
  'Get started': 'Bắt đầu',
  'Landing sections': 'Các phần trang chủ',
  'Go to {section}': 'Đến {section}',
  'Next: {section}': 'Tiếp: {section}',
  'Keep the curiosity going.': 'Giữ mãi tinh thần khám phá.',
  'Could not download the QR. Try again or use the transfer details.':
    'Không tải được ảnh QR. Hãy thử lại hoặc dùng thông tin chuyển khoản.',
  'Small quizzes. Big confidence.': 'Quiz nhỏ. Tự tin lớn.',
  'Small quizzes.': 'Quiz nhỏ.',
  'Big confidence.': 'Tự tin lớn.',
  'A little practice. A new possibility.': 'Luyện tập một chút. Mở thêm cơ hội.',
  'Make room for your next certification. Practice questions, try mock exams, and turn what you learn into progress.':
    'Tiến gần hơn tới chứng chỉ tiếp theo. Luyện câu hỏi, thử thi mô phỏng và tiến bộ qua từng buổi học.',
  'Start practicing': 'Bắt đầu luyện tập',
  'Take a look around': 'Khám phá QuizMos',
  'Jump into the quiz bank. No account needed to start.':
    'Bắt đầu với thư viện quiz. Chưa cần tạo tài khoản.',
  'Product preview': 'Minh họa sản phẩm',
  'A moment of practice': 'Một chút luyện tập',
  Illustration: 'Minh họa',
  'How do big goals become a little more achievable?': 'Làm sao để mục tiêu lớn trở nên gần hơn?',
  'Wait for the perfect moment': 'Chờ thời điểm hoàn hảo',
  'Take it one question at a time': 'Bắt đầu từ từng câu hỏi',
  'Keep your curiosity going.': 'Giữ mãi tinh thần khám phá.',
  'Learn. Review. Give it another try.': 'Học. Ôn lại. Thử thêm lần nữa.',
  'YOUR PACE. YOUR PATH.': 'NHỊP HỌC CỦA BẠN. CON ĐƯỜNG CỦA BẠN.',
  'A study space that moves with you.': 'Góc học tập theo nhịp của bạn.',
  'A quick practice session or a focused exam run. Pick what you need today.':
    'Luyện nhanh vài câu hay tập trung làm bài thi. Chọn cách học bạn cần hôm nay.',
  'Practice with purpose': 'Luyện tập có định hướng',
  'Work through questions at your own pace. Review answers and explore explanations as you go.':
    'Làm câu hỏi theo nhịp riêng. Xem lại đáp án và tìm hiểu lời giải trong lúc học.',
  'Find your exam rhythm': 'Làm quen nhịp thi',
  'Try a timed mock exam, then review the questions that deserve another look.':
    'Thử bài thi mô phỏng có thời gian, rồi ôn lại những câu cần xem kỹ hơn.',
  'Connect the concepts': 'Kết nối kiến thức',
  'Use study guides available for supported banks to put individual answers into context.':
    'Dùng tài liệu ôn tập của các bộ câu hỏi được hỗ trợ để hiểu kiến thức trong bối cảnh rộng hơn.',
  'FIND YOUR NEXT CHALLENGE': 'TÌM THỬ THÁCH TIẾP THEO',
  'A place to begin.': 'Một điểm khởi đầu.',
  'Explore the quiz bank': 'Khám phá thư viện quiz',
  'Explore {code}': 'Khám phá {code}',
  'ONE QUESTION IS A START': 'MỘT CÂU HỎI LÀ MỘT KHỞI ĐẦU',
  'Make your next study session count.': 'Bắt đầu buổi học ý nghĩa tiếp theo.',
  'Open the quiz bank': 'Mở thư viện quiz',
  'Enjoying QuizMos?': 'Bạn thích QuizMos?',
  'Support the project': 'Ủng hộ dự án',
  'Support QuizMos': 'Ủng hộ QuizMos',
  'Back to home': 'Về trang chủ',
  'A LITTLE SUPPORT GOES A LONG WAY': 'MỘT CHÚT ỦNG HỘ, THÊM NHIỀU ĐỘNG LỰC',
  'If QuizMos has been part of your learning journey, you can support its continued development with a voluntary donation.':
    'Nếu QuizMos đã đồng hành cùng bạn trong hành trình học tập, bạn có thể tự nguyện ủng hộ để dự án tiếp tục phát triển.',
  'Scan. Support. Keep learning.': 'Quét mã. Ủng hộ. Tiếp tục học.',
  'Scan with your banking app and choose any amount in VND.':
    'Quét mã bằng app ngân hàng và chọn số tiền VND bạn muốn ủng hộ.',
  'QR image could not be loaded. Use the transfer details instead.':
    'Không tải được ảnh QR. Bạn có thể dùng thông tin chuyển khoản bên cạnh.',
  'VietQR for the donation account': 'VietQR của tài khoản nhận ủng hộ',
  'Download QR': 'Tải ảnh QR',
  'On the same phone? Save the QR, then choose it from your banking app’s photo library if supported. You can also copy the account details.':
    'Đang dùng cùng điện thoại? Lưu QR rồi chọn ảnh trong app ngân hàng nếu được hỗ trợ. Bạn cũng có thể sao chép thông tin tài khoản.',
  'BANK TRANSFER · VND': 'CHUYỂN KHOẢN NGÂN HÀNG · VND',
  'Your support, your choice.': 'Ủng hộ theo cách của bạn.',
  Bank: 'Ngân hàng',
  'Account holder': 'Tên người nhận',
  'Account number': 'Số tài khoản',
  'Transfer note': 'Nội dung chuyển khoản',
  'Copy account number': 'Sao chép số tài khoản',
  'Copy transfer note': 'Sao chép nội dung chuyển khoản',
  'Copied to clipboard.': 'Đã sao chép.',
  'Could not copy. Select the text and copy it manually.':
    'Không sao chép được. Hãy chọn văn bản và sao chép thủ công.',
  'Check the recipient before confirming.': 'Kiểm tra người nhận trước khi xác nhận.',
  'Make sure your banking app shows the account holder and account number above. Enter the amount you want to donate.':
    'Đối chiếu tên và số tài khoản trong app ngân hàng với thông tin ở trên. Nhập số tiền bạn muốn ủng hộ.',
  'QuizMos does not automatically track transfers or confirm receipt. A donation is optional and does not unlock study features.':
    'QuizMos chưa tự động theo dõi giao dịch hoặc xác nhận đã nhận tiền. Ủng hộ là tự nguyện và không mở khóa tính năng học tập.',
  'Donations are not available yet.': 'Trang ủng hộ chưa sẵn sàng.',
  'We are checking the transfer details. In the meantime, your next quiz is ready when you are.':
    'Thông tin chuyển khoản đang được kiểm tra. Trong lúc chờ, bạn vẫn có thể tiếp tục luyện tập.',
  'Thank you for being part of QuizMos.': 'Cảm ơn bạn đã đồng hành cùng QuizMos.',
  'Could not reach App AI. Retry to check the same attempt.':
    'Chưa kết nối được AI ứng dụng. Thử lại để kiểm tra cùng lượt đã gửi.',
  'AI source': 'Nguồn AI',
  'App AI': 'AI ứng dụng',
  'Your API key': 'API key của bạn',
  'Saved explanation': 'Lời giải đã lưu',
  '{remaining}/{limit} App AI attempts left today':
    'Còn {remaining}/{limit} lượt AI ứng dụng hôm nay',
  'Resets at {time}': 'Đặt lại lúc {time}',
  'Guests use their own API key. Sign in to access App AI.':
    'Khách dùng API key riêng. Đăng nhập để dùng AI ứng dụng.',
  'App AI is being set up. You can use your own API key.':
    'AI ứng dụng đang được thiết lập. Bạn có thể dùng API key riêng.',
  'New attempts use quota, including failed requests sent to the model. Saved results do not.':
    'Lượt tạo mới được tính vào hạn mức, kể cả yêu cầu lỗi đã gửi đến model. Xem kết quả đã lưu không tốn lượt.',
  'Regenerating uses a new App AI attempt.': 'Tạo lại sẽ dùng thêm một lượt AI ứng dụng.',
  'Sign in again to use App AI.': 'Đăng nhập lại để dùng AI ứng dụng.',
  'Could not verify your sign-in. Please retry.': 'Chưa xác minh được đăng nhập. Vui lòng thử lại.',
  'This question cannot be sent to App AI. Check its format.':
    'Không thể gửi câu hỏi này đến AI ứng dụng. Hãy kiểm tra định dạng.',
  'This question is too long for App AI. You can choose your own API key.':
    'Câu hỏi quá dài cho AI ứng dụng. Bạn có thể chọn API key riêng.',
  'You have used your App AI allowance for today.': 'Bạn đã dùng hết lượt AI ứng dụng hôm nay.',
  'App AI has reached its daily allowance. Please return after the reset.':
    'AI ứng dụng đã hết hạn mức hôm nay. Vui lòng quay lại sau thời điểm đặt lại.',
  'Another App AI request is still running for your account.':
    'Tài khoản của bạn đang có một yêu cầu AI ứng dụng được xử lý.',
  'This request is still running. Retry to check its result.':
    'Yêu cầu vẫn đang được xử lý. Thử lại để kiểm tra kết quả.',
  'This request changed. Select Regenerate to start a new attempt.':
    'Yêu cầu đã thay đổi. Chọn Tạo lại để bắt đầu lượt mới.',
  'This request has expired. Select Regenerate to start a new attempt.':
    'Yêu cầu đã hết hạn. Chọn Tạo lại để bắt đầu lượt mới.',
  'App AI is unavailable. You can choose your own API key.':
    'AI ứng dụng chưa khả dụng. Bạn có thể chọn API key riêng.',
  'This attempt timed out. Regenerate starts a new attempt and uses quota.':
    'Yêu cầu quá thời gian chờ. Tạo lại sẽ bắt đầu và tính một lượt mới.',
  Account: 'Tài khoản',
  'Preview stays in this tab until you save it to your account.':
    'Bản xem trước ở trong tab này cho đến khi bạn chọn lưu vào tài khoản.',
  'Cloud save limit: {limit} KiB. Larger quizzes can be used in this tab.':
    'Giới hạn lưu cloud: {limit} KiB. Quiz lớn hơn có thể dùng trong tab này.',
  'The server rejected this quiz. Check its format and reduce its size, then retry.':
    'Máy chủ từ chối quiz này. Kiểm tra định dạng, giảm kích thước rồi thử lại.',
  'Saved quizzes': 'Quiz đã lưu',
  '{count}/{limit} saved quizzes': 'Đã lưu {count}/{limit} quiz',
  'Too many quiz changes. Try again in a minute.':
    'Bạn đã thay đổi quá nhiều lần. Hãy thử lại sau một phút.',
  'Saved quizzes are under maintenance. Your input is kept for retry.':
    'Quiz đã lưu đang được bảo trì. Nội dung của bạn được giữ lại để thử lại.',
  'Sign in to save and manage your private quizzes.':
    'Đăng nhập để lưu và quản lý quiz riêng tư của bạn.',
  'Guest uploads stay in this tab. Saving to your account is always your choice.':
    'Quiz chưa lưu chỉ dùng trong tab này. Bạn chủ động chọn lưu vào tài khoản.',
  'Loading saved quizzes…': 'Đang tải quiz đã lưu…',
  'No saved quizzes yet. Upload a file below to get started.':
    'Chưa có quiz đã lưu. Tải tệp lên bên dưới để bắt đầu.',
  'All 3 quiz slots are used. Replace or delete a saved quiz to make room.':
    'Bạn đã lưu đủ 3 quiz. Thay nội dung hoặc xóa một quiz để có chỗ trống.',
  'Saved content is invalid. Replace its JSON or delete this quiz.':
    'Nội dung đã lưu không hợp lệ. Hãy thay tệp JSON hoặc xóa quiz này.',
  'Study {name}': 'Học {name}',
  'Manage {name}': 'Quản lý {name}',
  Rename: 'Đổi tên',
  'Replace JSON': 'Thay JSON',
  Delete: 'Xóa',
  'Rename quiz': 'Đổi tên quiz',
  'Delete this quiz?': 'Xóa quiz này?',
  'Save name': 'Lưu tên',
  'This deletes the quiz and its saved progress. Other quizzes are kept.':
    'Thao tác này xóa quiz và tiến trình đã lưu của quiz đó. Các quiz khác được giữ lại.',
  'Upload a quiz': 'Tải quiz lên',
  'Quiz saved. Available on your signed-in devices.':
    'Đã lưu quiz. Bạn có thể học trên các thiết bị đã đăng nhập.',
  'Replacing {name}': 'Đang thay nội dung {name}',
  'Choose a JSON file below, then confirm the replacement. Saved progress will reset.':
    'Chọn tệp JSON bên dưới rồi xác nhận thay nội dung. Tiến trình đã lưu sẽ được đặt lại.',
  'Reload saved quizzes': 'Tải lại quiz đã lưu',
  'Replace quiz': 'Thay nội dung quiz',
  'Save to my quizzes': 'Lưu vào quiz của tôi',
  'Sign in to save': 'Đăng nhập để lưu',
  'Replace this quiz?': 'Thay nội dung quiz này?',
  'This replaces the questions and resets this quiz’s saved progress and local drafts. Other quizzes are kept.':
    'Thao tác này thay các câu hỏi, đặt lại tiến trình và bản nháp của quiz này. Các quiz khác được giữ lại.',
  'This quiz changed in another tab. Reload your saved quizzes and try again.':
    'Quiz đã thay đổi ở tab khác. Hãy tải lại danh sách rồi thử lại.',
  'This quiz is too large to save. Reduce its content to under 750 KiB and retry.':
    'Quiz quá lớn để lưu. Giảm nội dung xuống dưới 750 KiB rồi thử lại.',
  'Saving is not permitted. Check your account or contact the app owner, then retry.':
    'Không có quyền lưu. Kiểm tra tài khoản hoặc liên hệ chủ ứng dụng rồi thử lại.',
  'Could not reach your saved quizzes. Check your connection and retry.':
    'Không thể tải quiz đã lưu. Kiểm tra kết nối rồi thử lại.',
  'Please wait for the current quiz update.': 'Vui lòng chờ cập nhật quiz hiện tại.',
  'Your account changed. Please retry.': 'Tài khoản đã thay đổi. Vui lòng thử lại.',
  'This quiz is invalid. Check the file and retry.': 'Quiz không hợp lệ. Kiểm tra tệp rồi thử lại.',
  'The file is not valid JSON. Check its syntax and try again.':
    'Tệp JSON không hợp lệ. Kiểm tra cú pháp rồi thử lại.',
  'Enter a quiz name with 1–160 characters.': 'Nhập tên quiz dài từ 1–160 ký tự.',
  'Sign in to open your saved quiz.': 'Đăng nhập để mở quiz đã lưu.',
  'This saved quiz is no longer available. Open My quizzes to reload your list.':
    'Quiz đã lưu không còn khả dụng. Mở Quiz của tôi để tải lại danh sách.',
  'This quiz’s content has changed. Open My quizzes to start with the latest version.':
    'Nội dung quiz đã thay đổi. Mở Quiz của tôi để bắt đầu với phiên bản mới nhất.',
  'Certification practice': 'Luyện thi chứng chỉ',
  Providers: 'Nhà cung cấp',
  'Personal workspace': 'Không gian cá nhân',
  'Upload steps': 'Các bước tải quiz',
  Upload: 'Tải lên',
  Review: 'Kiểm tra',
  Study: 'Học',
  'No questions are available for a new mock exam.':
    'Không có câu hỏi nào phù hợp để bắt đầu bài thi thử mới.',
  'Upload your quiz': 'Tải quiz lên',
  'JSON · 1–100 questions · Max 1 MiB': 'JSON · 1–100 câu · Tối đa 1 MiB',
  'Only in this tab. Keep your JSON file.': 'Dùng trong tab này. Hãy giữ tệp JSON gốc.',
  'Sample JSON': 'JSON mẫu',
  'Format guide': 'Định dạng',
  'Continue with GitHub': 'Tiếp tục với GitHub',
  'Continue with Microsoft': 'Tiếp tục với Microsoft',
  Unavailable: 'Chưa hỗ trợ',
  'Sign out?': 'Đăng xuất?',
  'Local study drafts will be cleared. Saved checkpoints stay in your account.':
    'Bản nháp học trong tab sẽ được xóa. Tiến trình đã lưu vẫn ở trong tài khoản.',
  'Signing out will end this exam and clear its local draft. Saved checkpoints stay in your account.':
    'Đăng xuất sẽ kết thúc bài thi này và xóa bản nháp trong tab. Tiến trình đã lưu vẫn ở trong tài khoản.',
  Specialist: 'Chuyên biệt',
  'Choose a file': 'Chọn tệp',
  'Review your quiz': 'Kiểm tra quiz',
  'Start learning': 'Bắt đầu học',
  'Review the name and question count before you start.':
    'Kiểm tra tên và số câu hỏi trước khi bắt đầu.',
  'Choose a format, then copy or download a complete quiz example.':
    'Chọn định dạng rồi sao chép hoặc tải một quiz mẫu hoàn chỉnh.',
  'Question type': 'Loại câu hỏi',
  'Single choice': 'Một đáp án',
  'Multiple choice': 'Nhiều đáp án',
  'Yes / No': 'Yes / No',
  'Dropdown rows': 'Dropdown theo hàng',
  'Inline dropdown': 'Dropdown trong dòng',
  'Use an array with one correct option key.': 'Dùng mảng chứa một ký hiệu đáp án đúng.',
  'Put every correct option key in the answer array.':
    'Đưa tất cả ký hiệu đáp án đúng vào mảng answer.',
  'Give each statement a unique ID and map it to Yes or No.':
    'Đặt ID riêng cho từng phát biểu và ánh xạ đến lựa chọn Yes hoặc No.',
  'Each slot needs a label, its own options and a correct answer key.':
    'Mỗi ô cần có nhãn, bộ lựa chọn riêng và ký hiệu đáp án đúng.',
  'Include each {{slotId}} exactly once in the template.':
    'Đưa mỗi {{slotId}} vào template đúng một lần.',
  'Copy JSON': 'Sao chép JSON',
  'Download example': 'Tải tệp mẫu',
  'Complete JSON example': 'Ví dụ JSON hoàn chỉnh',
  'Example JSON copied.': 'Đã sao chép JSON mẫu.',
  'Copy is unavailable. Download the example instead.':
    'Không sao chép được. Bạn có thể tải tệp mẫu.',
  'File requirements': 'Yêu cầu của tệp',
  'Before you upload': 'Trước khi tải lên',
  'The file must be a JSON array of questions.': 'Tệp phải là một mảng JSON chứa các câu hỏi.',
  'Include 1–100 questions with unique IDs.':
    'Có từ 1 đến 100 câu hỏi với các ID không trùng nhau.',
  'Every answer must reference an existing option.':
    'Mỗi đáp án phải trỏ đến một lựa chọn có trong câu hỏi.',
  'Keep the file under 1 MiB.': 'Dung lượng tệp dưới 1 MiB.',
  'Required fields': 'Các trường bắt buộc',
  'A unique string or number for each question.': 'Một chuỗi hoặc số riêng biệt cho từng câu hỏi.',
  'The question text.': 'Nội dung câu hỏi.',
  'Choice keys mapped to their text. Dropdowns use one map per slot.':
    'Ký hiệu lựa chọn và nội dung tương ứng. Dropdown dùng một bảng lựa chọn cho mỗi ô.',
  'An array of option keys, or a mapping for yes/no and dropdown parts.':
    'Mảng ký hiệu đáp án, hoặc bảng ánh xạ cho từng phần yes/no và dropdown.',
  'Optional fields': 'Các trường tùy chọn',
  'Your study space': 'Không gian học của bạn',
  'Pick up where you left off.': 'Tiếp tục từ nơi bạn đã dừng.',
  'Sign in to save your checkpoints and make the most of every practice session.':
    'Đăng nhập để lưu vị trí và học hiệu quả hơn trong mỗi phiên luyện tập.',
  'Resume saved checkpoints across devices': 'Tiếp tục từ vị trí đã lưu trên nhiều thiết bị',
  'Get AI explanations with your own API key': 'Nhận giải thích AI bằng API key của bạn',
  'The quiz bank is always open to guests.':
    'Bạn có thể dùng thư viện quiz mà không cần tài khoản.',
  'Continue as guest': 'Tiếp tục không đăng nhập',
  'Saved position': 'Vị trí đã lưu',
  'missing or invalid id, question, or imageUrl.':
    'Thiếu hoặc sai ID, nội dung câu hỏi hoặc đường dẫn ảnh.',
  'invalid template or instruction.': 'Mẫu câu hoặc hướng dẫn không hợp lệ.',
  'duplicate question ID.': 'ID câu hỏi bị trùng.',
  'unsupported question type.': 'Loại câu hỏi chưa được hỗ trợ.',
  'invalid choices or answer keys.': 'Lựa chọn hoặc ký hiệu đáp án không hợp lệ.',
  'missing statements/slots or answer mapping.': 'Thiếu các phần của câu hỏi hoặc bảng đáp án.',
  'invalid or duplicate part ID.': 'ID của phần câu hỏi bị sai hoặc trùng.',
  'invalid part label.': 'Nhãn của phần câu hỏi không hợp lệ.',
  'answer mapping must match every part exactly.':
    'Đáp án phải khớp đầy đủ với từng phần của câu hỏi.',
  'yes_no requires Yes and No options.': 'Câu yes_no cần có hai lựa chọn Yes và No.',
  'dropdown options must match every slot.': 'Lựa chọn dropdown phải khớp với từng ô.',
  'unsupported dropdown layout.': 'Bố cục dropdown chưa được hỗ trợ.',
  'inline dropdown requires a template.': 'Dropdown trong dòng cần có mẫu câu.',
  'template must include each slot exactly once.': 'Mẫu câu phải chứa mỗi ô đúng một lần.',
  'row dropdowns require labels.': 'Dropdown theo hàng cần có nhãn.',
  'Missed questions': 'Sai và bỏ trống',
  'Existing draft: {count} questions. The timer keeps running.':
    'Bản nháp hiện có: {count} câu. Thời gian vẫn tiếp tục chạy.',
  Question: 'Câu hỏi',
  'Previous page': 'Trang trước',
  'Next page': 'Trang sau',
  'Could not save progress. Please retry.': 'Không lưu được vị trí. Vui lòng thử lại.',
  'Sign in to Google AI Studio with your Google account and open API Keys.':
    'Đăng nhập Google AI Studio bằng tài khoản Google và mở API Keys.',
  'Choose Create API key and select a project. If your existing project is missing, import it from Dashboard → Projects first.':
    'Chọn Create API key và chọn dự án. Nếu chưa thấy dự án hiện có, nhập dự án từ Dashboard → Projects trước.',
  'Copy the generated key, paste it below and select Save. You can then use Test connection to check it.':
    'Sao chép key vừa tạo, dán vào ô bên dưới rồi chọn Lưu key. Sau đó có thể kiểm tra kết nối.',
  'Sign in to GroqCloud and open API Keys.': 'Đăng nhập GroqCloud và mở API Keys.',
  'Choose Create API Key, give the key a name and create it.':
    'Chọn Create API Key, đặt tên rồi tạo key.',
  'Copy the new key, paste it below and select Save. You can then use Test connection to check it.':
    'Sao chép key mới, dán vào ô bên dưới rồi chọn Lưu key. Sau đó có thể kiểm tra kết nối.',
  'Could not load AI keys from your profile. Please retry.':
    'Không tải được API key từ tài khoản. Vui lòng thử lại.',
  'Your sign-in session changed. Please retry.': 'Phiên đăng nhập đã thay đổi. Vui lòng thử lại.',
  'Could not save the AI key to your profile. Please retry.':
    'Không lưu được API key vào tài khoản. Vui lòng thử lại.',
  'Quiz Bank': 'Thư viện quiz',
  'My quizzes': 'Quiz của tôi',
  Language: 'Ngôn ngữ',
  Settings: 'Cài đặt',
  'AI Settings': 'Cài đặt AI',
  'Sign in': 'Đăng nhập',
  'Sign out': 'Đăng xuất',
  'Continue with Google': 'Tiếp tục với Google',
  Close: 'Đóng',
  Cancel: 'Hủy',
  Done: 'Xong',
  Save: 'Lưu',
  Retry: 'Thử lại',
  Back: 'Quay lại',
  Remove: 'Xóa',
  'Replace file': 'Thay tệp',
  'Switch to light mode': 'Chuyển sang giao diện sáng',
  'Switch to dark mode': 'Chuyển sang giao diện tối',
  'Learn at your own pace.': 'Học theo nhịp của bạn.',
  'View on GitHub': 'Xem trên GitHub',
  'Start with a featured exam or explore each provider.':
    'Bắt đầu với kỳ thi nổi bật hoặc tìm theo từng nhà cung cấp.',
  'Find a certification': 'Tìm chứng chỉ',
  'Name, exam code or provider…': 'Tên, mã kỳ thi hoặc nhà cung cấp…',
  'Featured exams': 'Kỳ thi nổi bật',
  Featured: 'Nổi bật',
  'Browse by provider': 'Duyệt theo nhà cung cấp',
  'Search results': 'Kết quả tìm kiếm',
  'Clear search': 'Xóa tìm kiếm',
  'No matching quizzes': 'Không có quiz phù hợp',
  'Try a different name or exam code.': 'Thử tên hoặc mã kỳ thi khác.',
  '{count} quiz sets': '{count} bộ quiz',
  '{count} questions': '{count} câu hỏi',
  'Continue learning': 'Tiếp tục học',
  Resume: 'Tiếp tục',
  'Saved at question {number}': 'Đã lưu tại câu {number}',
  'Start from beginning': 'Bắt đầu từ đầu',
  Practice: 'Luyện tập',
  'Mock exam': 'Thi thử',
  'Exam mode': 'Chế độ thi',
  'Standard exam': 'Thi tiêu chuẩn',
  'Learning exam': 'Thi có phản hồi',
  'See answers after submitting or when time is up.': 'Xem đáp án sau khi nộp bài hoặc hết giờ.',
  'See feedback after answering each question. The timer keeps running.':
    'Xem đáp án khi trả lời đủ mỗi câu. Thời gian vẫn tiếp tục chạy.',
  'Saved exam: {mode} · {count} questions. The timer keeps running.':
    'Bài đã lưu: {mode} · {count} câu. Thời gian vẫn tiếp tục chạy.',
  'Resume keeps your saved settings. These choices apply to a new exam.':
    'Tiếp tục giữ thiết lập của bài đã lưu. Các lựa chọn này áp dụng cho bài thi mới.',
  'Learning exam score uses your final answers.':
    'Điểm thi có phản hồi được tính theo đáp án cuối cùng của bạn.',
  'Quick Summary': 'Ôn tập nhanh',
  'Read Quick Summary': 'Đọc tài liệu ôn tập',
  'Quiz overview': 'Thông tin quiz',
  'Back to library': 'Về thư viện',
  'Choose how to study': 'Chọn cách học',
  'Learn with instant feedback.': 'Học với phản hồi ngay sau khi trả lời.',
  'Review key concepts and common traps.': 'Ôn kiến thức trọng tâm và các bẫy thường gặp.',
  'Answer random questions against the clock.': 'Làm câu hỏi ngẫu nhiên trong thời gian giới hạn.',
  Questions: 'Số câu',
  'Time limit': 'Thời gian',
  '{count} minutes': '{count} phút',
  'No time limit': 'Không giới hạn thời gian',
  'Start practice': 'Bắt đầu luyện tập',
  'Start mock exam': 'Bắt đầu thi thử',
  Available: 'Có sẵn',
  'No guide published yet': 'Chưa có tài liệu ôn tập',
  'Loading quiz…': 'Đang tải quiz…',
  'Could not load this quiz.': 'Không tải được quiz này.',
  'Please retry or return to the library.': 'Vui lòng thử lại hoặc trở về thư viện.',
  'This quiz is no longer available.': 'Quiz này không còn trong thư viện.',
  'Quiz content changed. Your saved position has been adjusted.':
    'Nội dung quiz đã thay đổi. Vị trí đã lưu được điều chỉnh.',
  'Could not load saved progress.': 'Không tải được tiến trình đã lưu.',
  'Checking saved progress…': 'Đang kiểm tra tiến trình đã lưu…',
  'Your uploaded quiz': 'Quiz bạn đã tải lên',
  'Practise with your own questions.': 'Luyện tập với bộ câu hỏi của bạn.',
  'Drop a JSON file here, or choose a file': 'Kéo tệp JSON vào đây hoặc chọn tệp',
  'Choose JSON file': 'Chọn tệp JSON',
  'A quiz must contain 1–100 questions.': 'Một quiz phải có từ 1 đến 100 câu hỏi.',
  'Use this quiz': 'Sử dụng quiz',
  'Quiz name': 'Tên quiz',
  Preview: 'Xem trước',
  'Download sample JSON': 'Tải JSON mẫu',
  'Question format guide': 'Hướng dẫn định dạng câu hỏi',
  'Choose a JSON file to get started.': 'Chọn tệp JSON để bắt đầu.',
  'This upload is available in this tab. Keep your file to use it on another device.':
    'Tệp này dùng được trong tab hiện tại. Giữ tệp gốc để sử dụng trên thiết bị khác.',
  'Only JSON files are supported.': 'Chỉ hỗ trợ tệp JSON.',
  'The file is too large. Please use a file under 1 MiB.':
    'Tệp quá lớn. Vui lòng chọn tệp dưới 1 MiB.',
  'Invalid quiz file': 'Tệp quiz không hợp lệ',
  'Could not read this file.': 'Không đọc được tệp này.',
  'Remove this upload?': 'Xóa quiz đã tải lên?',
  'You can upload the original file again.': 'Bạn có thể tải lại tệp gốc.',
  'Question {number} of {total}': 'Câu {number} / {total}',
  'Question {number}': 'Câu {number}',
  '{count} of {total} answered': 'Đã trả lời {count}/{total} câu',
  Answered: 'Đã trả lời',
  Unanswered: 'Chưa trả lời',
  Incomplete: 'Chưa hoàn tất',
  Flagged: 'Đã đánh dấu',
  Correct: 'Đúng',
  Incorrect: 'Sai',
  Current: 'Đang xem',
  'Question navigator': 'Danh sách câu',
  Previous: 'Câu trước',
  'Next question': 'Câu tiếp',
  'Go to question': 'Đến câu',
  Explain: 'Giải thích',
  Copy: 'Sao chép',
  'Question copied!': 'Đã sao chép câu hỏi!',
  'Could not copy. Please select and copy the question manually.':
    'Không sao chép được. Hãy chọn và sao chép nội dung câu hỏi.',
  'Save position': 'Lưu vị trí',
  'Position saved': 'Đã lưu vị trí',
  'Save position?': 'Lưu vị trí?',
  'Save question {number} as your cloud checkpoint?':
    'Lưu câu {number} làm vị trí tiếp tục trên tài khoản?',
  'Other quiz checkpoints are kept.': 'Các vị trí đã lưu của quiz khác được giữ nguyên.',
  'Sign in to save a cloud checkpoint.': 'Đăng nhập để lưu vị trí trên tài khoản.',
  'Cloud checkpoints are available for library quizzes.':
    'Có thể lưu vị trí trên tài khoản cho quiz trong thư viện.',
  'Your saved question was removed. Save a new position.':
    'Câu đã lưu không còn trong quiz. Hãy lưu vị trí mới.',
  'Draft saved in this tab': 'Đã lưu bản nháp trong tab này',
  'Draft storage is unavailable in this browser.': 'Trình duyệt không lưu được bản nháp.',
  'Start a new practice session': 'Luyện tập lại từ đầu',
  'Reset this practice session?': 'Bắt đầu lại phiên luyện tập?',
  'Your cloud checkpoint is kept.': 'Vị trí trên tài khoản được giữ nguyên.',
  'Sign in to use AI explanations.': 'Đăng nhập để dùng giải thích AI.',
  'Choose one answer': 'Chọn một đáp án',
  'Choose {count} answers': 'Chọn {count} đáp án',
  'Correct answer!': 'Chính xác!',
  'Review the correct answer below.': 'Xem đáp án đúng bên dưới.',
  'Your answer': 'Đáp án của bạn',
  'Correct answer': 'Đáp án đúng',
  'Not answered': 'Chưa trả lời',
  'Question illustration': 'Hình minh họa câu hỏi',
  'Open question illustration': 'Mở hình minh họa câu hỏi',
  'Question illustration is unavailable.': 'Không tải được hình minh họa câu hỏi.',
  'Zoom in': 'Phóng to',
  'Zoom out': 'Thu nhỏ',
  'Select an answer': 'Chọn đáp án',
  'Answer for {part}': 'Đáp án cho {part}',
  'Completed {count} of {total}': 'Đã hoàn thành {count}/{total}',
  'Review the correct answer for each part above.': 'Xem đáp án đúng của từng phần bên trên.',
  Flag: 'Đánh dấu',
  Unflag: 'Bỏ đánh dấu',
  'Submit exam': 'Nộp bài',
  'Review before submitting': 'Kiểm tra trước khi nộp',
  'Continue exam': 'Tiếp tục làm bài',
  'Submit and view results': 'Nộp và xem kết quả',
  'You have {count} unanswered questions. They receive no points.':
    'Bạn còn {count} câu chưa trả lời. Các câu này không được tính điểm.',
  'Answers are locked after submission.': 'Không thể sửa đáp án sau khi nộp bài.',
  'Time remaining': 'Thời gian còn lại',
  'Leave this exam?': 'Rời bài thi?',
  'Your draft will remain in this tab. The timer keeps running.':
    'Bản nháp được giữ trong tab này. Thời gian vẫn tiếp tục chạy.',
  'Leave exam': 'Rời bài thi',
  'Exam results': 'Kết quả bài thi',
  'Time is up': 'Hết giờ',
  Pass: 'Đạt',
  'Not passed': 'Chưa đạt',
  'Passing requires more than 80%.': 'Cần trên 80% để đạt.',
  Score: 'Điểm số',
  'All questions': 'Tất cả câu',
  'Review missed questions': 'Ôn câu sai và bỏ trống',
  'No questions match this filter.': 'Không có câu phù hợp với bộ lọc.',
  'Start a new exam': 'Làm bài thi mới',
  'Start a new exam?': 'Bắt đầu bài thi mới?',
  'This replaces the draft in this tab.': 'Bài mới sẽ thay bản nháp trong tab này.',
  'Question Explanation': 'Giải thích câu hỏi',
  'Included explanation': 'Giải thích có sẵn',
  'AI explanation': 'Giải thích AI',
  'Generating explanation…': 'Đang tạo giải thích…',
  Regenerate: 'Tạo lại',
  'Provided with this quiz. Compare it with the question and marked answer.':
    'Nội dung đi kèm quiz. Đối chiếu với câu hỏi và đáp án được đánh dấu.',
  'Regenerating sends a new AI request using your provider quota.':
    'Tạo lại sẽ gửi yêu cầu AI mới và sử dụng hạn mức của nhà cung cấp.',
  'Could not generate an explanation. Please retry.':
    'Không tạo được giải thích. Vui lòng thử lại.',
  'Manage keys': 'Quản lý key',
  'Key provider': 'Nhà cung cấp key',
  'API key help': 'Hướng dẫn API key',
  Help: 'Hướng dẫn',
  Test: 'Kiểm tra',
  'App AI, no API key needed.': 'App AI không cần key.',
  'Save a key for one or both providers.': 'Bạn có thể lưu key của một hoặc cả hai nhà cung cấp.',
  'Testing uses provider quota.': 'Kiểm tra sẽ dùng hạn mức của nhà cung cấp.',
  'Remove this API key?': 'Xóa API key này?',
  'You will need to enter it again to use this provider.':
    'Bạn cần nhập lại key để dùng nhà cung cấp này.',
  'Add a key for Gemini or Groq to use AI explanations.':
    'Thêm API key Gemini hoặc Groq để sử dụng giải thích AI.',
  'Keys are saved in your profile. Signing out keeps your saved keys.':
    'Key được lưu trong tài khoản. Đăng xuất vẫn giữ key đã lưu.',
  'Guest keys stay in this browser and are cleared when your account changes.':
    'Key của khách được lưu trong trình duyệt này và được xóa khi đổi tài khoản.',
  'Get API key': 'Lấy API key',
  'Official setup guide': 'Hướng dẫn chính thức',
  'Save key': 'Lưu key',
  'Test connection': 'Kiểm tra kết nối',
  'Clear key': 'Xóa key',
  '{provider} API key': 'API key {provider}',
  'Enter your {provider} API key': 'Nhập API key {provider}',
  'How to get a {provider} API key': 'Cách lấy API key {provider}',
  'Connected: {model}': 'Đã kết nối: {model}',
  'API key removed.': 'Đã xóa API key.',
  'API key saved to your profile.': 'Đã lưu API key vào tài khoản.',
  'API key saved in this browser.': 'Đã lưu API key trong trình duyệt này.',
  'Could not load AI keys. Close settings and retry.':
    'Không tải được API key. Đóng cài đặt và thử lại.',
  'Testing sends a small request and uses provider quota. Save the key to use it for explanations.':
    'Kiểm tra sẽ gửi một yêu cầu nhỏ và dùng hạn mức nhà cung cấp. Lưu key để sử dụng cho giải thích.',
  'Profile: {name}': 'Tài khoản: {name}',
  'Signed out successfully': 'Đã đăng xuất',
  'Could not sign out. Please retry.': 'Không đăng xuất được. Vui lòng thử lại.',
  'Could not sign in. Please retry.': 'Không đăng nhập được. Vui lòng thử lại.',
  'Could not continue this study draft after signing in.':
    'Không thể tiếp tục bản nháp này sau khi đăng nhập.',
  'Choose which study draft to keep': 'Chọn bản nháp muốn giữ',
  'Continue guest draft': 'Tiếp tục bản nháp khách',
  'Keep account draft': 'Giữ bản nháp tài khoản',
  'This account already has a draft for this session. Continuing the guest draft replaces the account draft in this tab. Keeping the account draft discards the guest draft.':
    'Tài khoản này đã có bản nháp cho phiên học này. Tiếp tục bản nháp khách sẽ thay bản nháp tài khoản trong tab này. Giữ bản nháp tài khoản sẽ bỏ bản nháp khách.',
  'Welcome, {name}!': 'Chào {name}!',
  Contents: 'Mục lục',
  Sources: 'Nguồn tham khảo',
  'Back to quiz overview': 'Về thông tin quiz',
  'Back to summary': 'Về tài liệu ôn tập',
  'Loading Quick Summary…': 'Đang tải tài liệu ôn tập…',
  'Quick Summary could not be loaded': 'Không tải được tài liệu ôn tập',
  '{minutes} min · {count} topics': '{minutes} phút · {count} chủ đề',
  'Practise {count} related questions': 'Luyện {count} câu liên quan',
  'The question bank has changed since this guide was reviewed. Check the related questions.':
    'Bộ câu hỏi đã thay đổi từ khi tài liệu được rà soát. Hãy đối chiếu các câu liên quan.',
  'Back to top': 'Về đầu trang',
  'This question is no longer available.': 'Câu hỏi này không còn trong quiz.',
  Foundations: 'Nền tảng',
  Foundation: 'Nền tảng',
  Fundamentals: 'Cơ bản',
  Associate: 'Associate',
  Professional: 'Professional',
  Expert: 'Expert',
  Advanced: 'Nâng cao',
  'Choice bank': 'Các lựa chọn',
  'Recorded placements': 'Các vị trí đã ghi nhận',
  'Drag a handle, or select a choice and then a slot. Escape cancels; Delete clears a focused slot.':
    'Kéo tay nắm hoặc chọn một lựa chọn rồi chọn ô đặt. Escape để hủy; Delete để xóa ô đang focus.',
  'Choice {key} selected. Choose a slot.': 'Đã chọn {key}. Hãy chọn ô đặt.',
  'Choice {key} placed in {part}.': 'Đã đặt {key} vào {part}.',
  'Placement cancelled. Answers kept.': 'Đã hủy thao tác. Câu trả lời được giữ nguyên.',
  'This choice cannot be placed here. Answers kept.':
    'Không thể đặt lựa chọn này vào đây. Câu trả lời được giữ nguyên.',
  'Answer cleared for {part}.': 'Đã xóa câu trả lời tại {part}.',
  'Drag choice {key}': 'Kéo lựa chọn {key}',
  'Drop or place here': 'Thả hoặc đặt vào đây',
  'Select a choice first.': 'Hãy chọn một lựa chọn trước.',
  'Clear {part}': 'Xóa {part}',
  'Release to place': 'Thả để đặt',
  'Choose another slot': 'Chọn ô khác',
  'Drag and drop rows': 'Kéo thả theo hàng',
  'Inline drag and drop': 'Kéo thả trong nội dung',
  'Use native choices and labelled drop slots with an answer mapping.':
    'Dùng lựa chọn kéo thả và các ô có nhãn, kèm mapping đáp án.',
  'Place native choices in {{slotId}} blanks; GitHub code expressions stay literal.':
    'Đặt lựa chọn kéo thả vào ô {{slotId}}; biểu thức code GitHub được giữ nguyên.',
  'Choice keys mapped to text. Dropdown and drag/drop questions use one map per slot.':
    'Key lựa chọn gắn với nội dung. Dropdown và kéo thả dùng một map cho mỗi slot.',
  'An array of option keys, or a mapping for yes/no, dropdown and drag/drop parts.':
    'Mảng key đáp án, hoặc mapping cho từng phần yes/no, dropdown và kéo thả.',
  'unsupported drag_drop layout.': 'layout drag_drop không được hỗ trợ.',
  'drag_drop options must match every slot.': 'options của drag_drop phải khớp từng slot.',
  'inline drag_drop requires a template.': 'drag_drop inline cần có template.',
  'row drag_drop questions require labels.': 'các slot drag_drop theo hàng cần có nhãn.',
  Practitioner: 'Practitioner',
  'Exam history': 'Lịch sử thi',
  'Sign in to use your exam history.': 'Đăng nhập để dùng lịch sử thi.',
  'This exam archive is invalid or uses an unsupported format.':
    'Bản lưu bài thi không hợp lệ hoặc dùng định dạng chưa được hỗ trợ.',
  'Your history is full. Delete an older attempt, then retry this result.':
    'Lịch sử đã đầy. Xóa một bài thi cũ rồi thử lưu kết quả này lại.',
  'This result is too large to archive. It remains in this tab.':
    'Kết quả này quá lớn để lưu vào lịch sử. Nội dung vẫn còn trong tab này.',
  'History access was denied. Please retry later.':
    'Quyền truy cập lịch sử bị từ chối. Vui lòng thử lại sau.',
  'Could not reach exam history. Check your connection and retry.':
    'Không kết nối được với lịch sử thi. Kiểm tra mạng rồi thử lại.',
  'The history service rejected this result. It remains in this tab.':
    'Dịch vụ lịch sử từ chối kết quả này. Nội dung vẫn còn trong tab.',
  'This attempt already has a different archive. It was not overwritten.':
    'Bài thi này đã có bản lưu khác. Bản lưu đó không bị ghi đè.',
  'The saved quiz changed or was removed. This result remains in this tab.':
    'Quiz đã lưu đã thay đổi hoặc bị xóa. Kết quả vẫn còn trong tab này.',
  'This archive was deleted. This tab result will not recreate it.':
    'Bản lưu đã bị xóa. Kết quả trong tab này sẽ không tạo lại bản lưu đó.',
  'This exam archive is no longer available.': 'Bản lưu bài thi này không còn khả dụng.',
  'Exam history is unavailable. Please retry later.':
    'Lịch sử thi chưa khả dụng. Vui lòng thử lại sau.',
  'The account changed. Open history from the current account.':
    'Tài khoản đã thay đổi. Hãy mở lịch sử từ tài khoản hiện tại.',
  'Please wait for the current history action.': 'Vui lòng chờ thao tác lịch sử hiện tại hoàn tất.',
  'Sign in to archive future exams. This result stays in this tab.':
    'Đăng nhập để lưu các bài thi tiếp theo. Kết quả này vẫn ở trong tab.',
  'Unsaved quiz results stay in this tab. Save the quiz before starting a future exam to keep history.':
    'Kết quả của quiz chưa lưu chỉ nằm trong tab này. Lưu quiz trước khi bắt đầu bài thi tiếp theo để giữ lịch sử.',
  'This completed exam stays in this tab. New exams can be archived.':
    'Bài thi đã hoàn thành này chỉ nằm trong tab. Các bài thi mới có thể được lưu vào lịch sử.',
  'This result stays in its original account and tab.':
    'Kết quả này được giữ trong tài khoản và tab ban đầu.',
  'Saving exam to history…': 'Đang lưu bài thi vào lịch sử…',
  'Exam saved to history.': 'Đã lưu bài thi vào lịch sử.',
  'View saved result': 'Xem kết quả đã lưu',
  'The current result remains available in this tab.':
    'Kết quả hiện tại vẫn có thể xem trong tab này.',
  'Manage history': 'Quản lý lịch sử',
  'Checking the original quiz…': 'Đang kiểm tra quiz gốc…',
  'The original quiz is still available.': 'Quiz gốc vẫn còn khả dụng.',
  'The source quiz changed. This review shows the saved version.':
    'Quiz gốc đã thay đổi. Phần xem lại này hiển thị phiên bản đã lưu.',
  'The original quiz is no longer available. Your archived questions remain here.':
    'Quiz gốc không còn khả dụng. Các câu hỏi đã lưu của bạn vẫn có ở đây.',
  'The saved quiz slot has been reused. This archive belongs to the original quiz.':
    'Vị trí lưu quiz đã được sử dụng lại. Bản lưu bài thi này vẫn thuộc quiz ban đầu.',
  'The original source status could not be checked. Archived content is still available.':
    'Chưa kiểm tra được trạng thái quiz gốc. Nội dung bài thi đã lưu vẫn có thể xem.',
  'The original illustration is unavailable. Saved question text remains available.':
    'Không tải được hình minh họa gốc. Nội dung câu hỏi đã lưu vẫn có thể xem.',
  'Read-only saved exam. The recorded result is shown without regrading.':
    'Bài thi đã lưu chỉ để xem. Kết quả được giữ theo lần chấm ban đầu.',
  'Delete archive': 'Xóa bản lưu',
  'Archived score': 'Điểm đã lưu',
  Ended: 'Kết thúc',
  Duration: 'Thời lượng',
  'Duration unavailable': 'Không rõ thời lượng',
  '{minutes} min {seconds} sec': '{minutes} phút {seconds} giây',
  'Recorded scoring policy': 'Quy tắc chấm điểm đã lưu',
  'Open current quiz': 'Mở quiz hiện tại',
  'Archived question': 'Câu hỏi đã lưu',
  'Filter questions': 'Lọc câu hỏi',
  'This saved exam has no flag data.': 'Bài thi đã lưu này không có dữ liệu cờ.',
  'Your saved answer': 'Câu trả lời đã lưu của bạn',
  'Correct answer in this snapshot': 'Đáp án đúng trong bản lưu này',
  'Archived question navigation': 'Điều hướng câu hỏi đã lưu',
  'Personal learning history, not an official exam credential.':
    'Lịch sử học cá nhân, không phải kết quả chứng nhận chính thức.',
  'Exam history is not available yet. Results remain in this tab.':
    'Lịch sử thi chưa được mở. Kết quả vẫn nằm trong tab này.',
  'Loading exam history…': 'Đang tải lịch sử thi…',
  'Sign in to view exam history': 'Đăng nhập để xem lịch sử thi',
  'Your saved exam results are private to your account.':
    'Kết quả bài thi đã lưu chỉ thuộc tài khoản của bạn.',
  'Loading saved result…': 'Đang tải kết quả đã lưu…',
  '{count}/{limit} saved exams': '{count}/{limit} bài thi đã lưu',
  'Statistics cover all retained attempts. Delete an archive to free space.':
    'Thống kê gồm tất cả bài thi còn được giữ. Xóa bản lưu để giải phóng chỗ.',
  'No saved exam results yet. Complete a future exam on a bank or a saved quiz to build your history.':
    'Chưa có kết quả bài thi đã lưu. Hoàn thành bài thi mới từ thư viện hoặc quiz đã lưu để tạo lịch sử.',
  'Retained history statistics': 'Thống kê lịch sử còn được giữ',
  Attempts: 'Lượt thi',
  Best: 'Cao nhất',
  Latest: 'Gần nhất',
  'Saved exams': 'Bài thi đã lưu',
  'Review saved result': 'Xem lại kết quả',
  Expired: 'Hết thời gian',
  Submitted: 'Đã nộp',
  'History pages': 'Các trang lịch sử',
  'Page {page} of {total}': 'Trang {page} / {total}',
  'Deleting an archive removes its questions and answers. A private deletion receipt remains to prevent stale retries from recreating it.':
    'Xóa bản lưu sẽ xóa câu hỏi và câu trả lời của bài thi đó. Một dấu xác nhận xóa riêng tư được giữ lại để tab cũ không tạo lại bản lưu.',
  'Back to history': 'Về lịch sử thi',
  'Refresh history': 'Tải lại lịch sử',
  'Archive deleted.': 'Đã xóa bản lưu.',
  'Saved quiz version': 'Phiên bản quiz đã lưu',
  'Delete this exam archive?': 'Xóa bản lưu bài thi này?',
  'Questions and answers will be removed from history. The original quiz is kept. A minimal deletion receipt remains.':
    'Câu hỏi và câu trả lời sẽ bị xóa khỏi lịch sử. Quiz gốc được giữ nguyên. Một dấu xác nhận xóa tối thiểu vẫn được lưu.',
  'Saved quiz exams can be archived separately. Replacing or deleting a quiz does not delete its exam history.':
    'Bài thi từ quiz đã lưu có thể được lưu lịch sử riêng. Thay JSON hoặc xóa quiz không xóa lịch sử thi của quiz đó.',
  'Archived exam results are kept separately. Delete them from Exam history when needed.':
    'Kết quả bài thi được giữ riêng. Hãy xóa chúng từ Lịch sử thi khi cần.',
};

export function translate(language, key, params = {}) {
  const singular = {
    'All {count} eligible questions': 'The only eligible question',
    '{count} reviews this week': '{count} review this week',
    '{count} active filters': '{count} active filter',
    '{count} questions selected': '{count} question selected',
    '{count} selected questions are unavailable and excluded.':
      '{count} selected question is unavailable and excluded.',
    '{count} quiz sets': '{count} quiz set',
    '{count} questions': '{count} question',
    '{count} minutes': '{count} minute',
  };
  let text =
    language === 'vi'
      ? (vi[key] ?? key)
      : params.count === 1 && singular[key]
        ? singular[key]
        : key;
  const questionError = language === 'vi' && key.match(/^Question (\d+): (.+)$/);
  if (questionError) text = `Câu ${questionError[1]}: ${vi[questionError[2]] ?? questionError[2]}`;
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(params, name) ? String(params[name]) : match
  );
}
