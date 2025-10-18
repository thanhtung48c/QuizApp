// Lấy các phần tử HTML
const questionTextElement = document.getElementById('question-text');
const optionsContainerElement = document.getElementById('options-container');
const nextButton = document.getElementById('next-btn');
const restartButton = document.getElementById('restart-btn');
const quizBodyElement = document.getElementById('quiz-body');
const resultContainerElement = document.getElementById('result-container');
const scoreTextElement = document.getElementById('score-text');
const totalQuestionsTextElement = document.getElementById('total-questions-text');

// Biến trạng thái của quiz
let allQuestions = []; // Mảng chứa tất cả câu hỏi từ JSON
let shuffledQuestions = []; // Mảng câu hỏi đã xáo trộn
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswer = null; // Lưu trữ đáp án đã chọn

// --- HÀM TẢI DỮ LIỆU ---
async function loadQuestions() {
  try {
    const response = await fetch('questions.json'); // Tải file JSON
    if (!response.ok) {
      throw new Error('Không thể tải file questions.json. Bạn có chắc là đã tải file về chưa?');
    }
    allQuestions = await response.json();
    if (allQuestions.length === 0) {
       questionTextElement.innerText = 'Lỗi: File JSON không có câu hỏi nào.';
       return;
    }
    startQuiz(); // Bắt đầu quiz sau khi tải xong
  } catch (error) {
    console.error(error);
    questionTextElement.innerText = 'Lỗi khi tải câu hỏi. Hãy kiểm tra Console (F12) để biết thêm chi tiết.';
  }
}

// --- HÀM BẮT ĐẦU QUIZ ---
function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  selectedAnswer = null;
  
  // Xáo trộn câu hỏi
  shuffledQuestions = [...allQuestions].sort(() => Math.random() - 0.5);
  
  // Hiển thị phần quiz và ẩn phần kết quả
  quizBodyElement.classList.remove('hide');
  resultContainerElement.classList.add('hide');
  
  // Hiển thị câu hỏi đầu tiên
  showQuestion();
}

// --- HÀM HIỂN THỊ CÂU HỎI ---
function showQuestion() {
  // Reset trạng thái
  resetState();
  
  // Lấy câu hỏi hiện tại
  let question = shuffledQuestions[currentQuestionIndex];
  
  // Hiển thị nội dung câu hỏi
  questionTextElement.innerText = `${currentQuestionIndex + 1}. ${question.question}`;
  
  // Tạo các nút đáp án
  question.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.innerText = option;
    button.classList.add('option-btn');
    
    // Gán sự kiện khi người dùng click vào đáp án
    button.addEventListener('click', () => selectAnswer(button, index));
    
    optionsContainerElement.appendChild(button);
  });
  
  // Ẩn nút "Câu tiếp theo"
  nextButton.classList.add('hide');
}

// Reset trạng thái của các nút đáp án
function resetState() {
  while (optionsContainerElement.firstChild) {
    optionsContainerElement.removeChild(optionsContainerElement.firstChild);
  }
  selectedAnswer = null;
}

// --- HÀM XỬ LÝ CHỌN ĐÁP ÁN ---
function selectAnswer(selectedButton, selectedIndex) {
  // Nếu đã chọn đáp án rồi thì không cho chọn lại
  if (selectedAnswer !== null) {
    return;
  }
  
  // Lưu lại đáp án đã chọn
  selectedAnswer = selectedIndex;
  
  // Đánh dấu nút được chọn
  selectedButton.classList.add('selected');

  // Lấy đáp án đúng
  const correctIndex = shuffledQuestions[currentQuestionIndex].answer;

  // Kiểm tra đáp án
  if (selectedIndex === correctIndex) {
    score++; // Tăng điểm
    selectedButton.classList.add('correct'); // Đổi màu xanh
  } else {
    selectedButton.classList.add('wrong'); // Đổi màu đỏ
    
    // Hiển thị đáp án đúng nếu chọn sai
    Array.from(optionsContainerElement.children)[correctIndex].classList.add('correct');
  }

  // Vô hiệu hóa tất cả các nút đáp án
  Array.from(optionsContainerElement.children).forEach(button => {
    button.disabled = true;
  });

  // Hiển thị nút "Câu tiếp theo"
  nextButton.classList.remove('hide');
}

// --- HÀM XỬ LÝ NÚT "CÂU TIẾP THEO" ---
function handleNextButton() {
  currentQuestionIndex++; // Chuyển sang câu hỏi tiếp theo
  
  // Kiểm tra xem còn câu hỏi không
  if (currentQuestionIndex < shuffledQuestions.length) {
    showQuestion();
  } else {
    // Nếu hết câu hỏi, hiển thị kết quả
    showResult();
  }
}

// --- HÀM HIỂN THỊ KẾT QUẢ ---
function showResult() {
  // Ẩn phần quiz và hiển thị phần kết quả
  quizBodyElement.classList.add('hide');
  resultContainerElement.classList.remove('hide');
  
  // Hiển thị điểm
  scoreTextElement.innerText = score;
  totalQuestionsTextElement.innerText = shuffledQuestions.length;
}

// Gán sự kiện click cho các nút
nextButton.addEventListener('click', () => {
  // Chỉ chuyển câu khi đã chọn đáp án
  if (selectedAnswer !== null) {
    handleNextButton();
  }
});

restartButton.addEventListener('click', startQuiz);

// Bắt đầu tải câu hỏi khi trang được mở
loadQuestions();