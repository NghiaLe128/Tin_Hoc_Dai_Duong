// Modal Management
class ModalManager {
  constructor() {
    // Options modal elements
    this.optionsModal = document.getElementById('optionsModal');
    this.modalTitle = document.getElementById('modalTitle');
    this.modalDescription = document.getElementById('modalDescription');
    this.closeModal = document.getElementById('closeModal');
    
    // Quiz selection modal elements
    this.quizSelectionModal = document.getElementById('quizSelectionModal');
    this.quizSelectionTitle = document.getElementById('quizSelectionTitle');
    this.quizSelectionDescription = document.getElementById('quizSelectionDescription');
    this.closeQuizSelection = document.getElementById('closeQuizSelection');
    this.quizList = document.getElementById('quizList');
    
    this.selectedLevel = '';
    this.init();
  }

  init() {
    // Close modal when clicking close button
    this.closeModal.addEventListener('click', () => this.hideModal());

    // Close modal when clicking overlay
    this.optionsModal.addEventListener('click', (e) => {
      if (e.target === this.optionsModal) {
        this.hideModal();
      }
    });

    // Close quiz selection modal
    this.closeQuizSelection.addEventListener('click', () => this.hideQuizSelectionModal());
    this.quizSelectionModal.addEventListener('click', (e) => {
      if (e.target === this.quizSelectionModal) {
        this.hideQuizSelectionModal();
      }
    });

    // Option card clicks
    const optionCards = document.querySelectorAll('.option-card');
    optionCards.forEach(card => {
      card.addEventListener('click', () => {
        const option = card.dataset.option;
        this.handleOptionSelection(option);
      });
    });

    // Option button clicks
    const optionButtons = document.querySelectorAll('.option-btn');
    optionButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('.option-card');
        const option = card.dataset.option;
        this.handleOptionSelection(option);
      });
    });
  }

  showModal(title, description) {
    this.modalTitle.textContent = title;
    this.modalDescription.textContent = description;
    this.optionsModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  hideModal() {
    this.optionsModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  showQuizSelectionModal(title, description) {
    this.quizSelectionTitle.textContent = title;
    this.quizSelectionDescription.textContent = description;
    this.quizSelectionModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  hideQuizSelectionModal() {
    this.quizSelectionModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  handleOptionSelection(option) {
    // This will be handled by the quiz manager
    if (window.quizManager) {
      window.quizManager.handleOptionSelection(option, this.selectedLevel);
    }
    this.hideModal();
  }

  setSelectedLevel(level) {
    this.selectedLevel = level;
    // Also update quiz manager's selected level and reload data
    if (window.quizManager) {
      window.quizManager.selectedLevel = level;
      window.quizManager.loadQuizData(level);
    }
  }

  showQuizSelection(quizzes, mode) {
    const modeText = mode === 'training' ? 'học tập' : 'kiểm tra';
    this.showQuizSelectionModal(
      `Chọn bộ câu hỏi để ${modeText}`,
      `Chọn một bộ câu hỏi để bắt đầu ${modeText}:`
    );

    // Clear existing quiz list
    this.quizList.innerHTML = '';

    // Add quiz items
    quizzes.forEach(quiz => {
      const quizItem = document.createElement('div');
      quizItem.className = 'quiz-item';
      quizItem.innerHTML = `
        <h4>${quiz.title}</h4>
        <p>${quiz.description}</p>
        <div class="quiz-meta">
          <span>📚 ${quiz.subject}</span>
          <span>📖 Lớp ${quiz.grade}</span>
          <span>📝 ${quiz.questions.length} câu hỏi</span>
        </div>
      `;
      
      quizItem.addEventListener('click', () => {
        if (window.quizManager) {
          window.quizManager.selectQuiz(quiz);
        }
        this.hideQuizSelectionModal();
      });
      
      this.quizList.appendChild(quizItem);
    });
  }
}

// Initialize modal manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.modalManager = new ModalManager();
});
