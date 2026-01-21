document.addEventListener('DOMContentLoaded', () => {

    /* --- DOM Elements --- */
    const reviewList = document.getElementById('reviewList');
    const pagination = document.getElementById('pagination');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const writeBtn = document.getElementById('writeBtn');

    // Modals
    const viewModal = document.getElementById('viewModal');
    const writeModal = document.getElementById('writeModal');
    const closeModals = document.querySelectorAll('.close-modal');

    // View Elements
    const viewTitle = document.getElementById('viewTitle');
    const viewAuthor = document.getElementById('viewAuthor');
    const viewDate = document.getElementById('viewDate');
    const viewContent = document.getElementById('viewContent');
    const editBtnModal = document.getElementById('editBtnModal');
    const deleteBtnModal = document.getElementById('deleteBtnModal');

    // Form Elements
    const reviewForm = document.getElementById('reviewForm');
    const editIdInput = document.getElementById('editId');
    const postTitle = document.getElementById('postTitle');
    const postAuthor = document.getElementById('postAuthor');
    const postPw = document.getElementById('postPw');
    const postContent = document.getElementById('postContent');
    const formTitle = document.getElementById('formTitle');


    /* --- State Management --- */
    const ITEMS_PER_PAGE = 10;
    let currentPage = 1;
    let currentReviews = []; // Filtered list
    let allReviews = [];     // Full data source

    /* --- Functions --- */

    async function loadReviews() {
        try {
            // 캐시 방지 (정렬 바꿨는데도 반영 안 되는 경우가 많음)
            const response = await fetch(`api/posts.php?_=${Date.now()}`);
            if (!response.ok) throw new Error('Network response was not ok');

            const json = await response.json();

            // posts.php가 배열을 주든, {items:[]}를 주든 대응
            allReviews = Array.isArray(json) ? json : (json.items || []);
            allReviews.sort((a, b) => b.id - a.id);

            handleSearch(false);
        } catch (error) {
            console.error('Failed to load reviews:', error);
            reviewList.innerHTML = '<tr><td colspan="5" class="text-center">데이터를 불러오는데 실패했습니다.</td></tr>';
        }
    }



    function renderBoard() {
        reviewList.innerHTML = '';

        // Pagination Logic
        const totalItems = currentReviews.length;
        const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        const pageData = currentReviews.slice(start, end);

        if (totalItems === 0) {
            reviewList.innerHTML = '<tr><td colspan="5" class="text-center" style="padding: 30px;">등록된 게시글이 없습니다.</td></tr>';
            pagination.innerHTML = '';
            return;
        }

        // Render Rows
        pageData.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.id}</td>
                <td class="title-col" onclick="openViewModal(${item.id})">${item.title}</td>
                <td>${item.author}</td>
                <td>${item.date}</td>
                <td>${item.views}</td>
            `;
            reviewList.appendChild(tr);
        });

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        pagination.innerHTML = '';
        if (totalPages <= 1) return;

        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = `page-btn ${i === currentPage ? 'active' : ''}`;
            btn.innerText = i;
            btn.onclick = () => {
                currentPage = i;
                renderBoard();
            };
            pagination.appendChild(btn);
        }
    }

    // --- Search ---
    function handleSearch(resetPage = true) {
        const query = searchInput.value.toLowerCase().trim();
        if (!query) {
            currentReviews = [...allReviews];
        } else {
            currentReviews = allReviews.filter(item =>
                item.title.toLowerCase().includes(query) ||
                item.author.toLowerCase().includes(query) ||
                item.content.toLowerCase().includes(query)
            );
        }
        if (resetPage) currentPage = 1;
        renderBoard();
    }

    searchBtn.onclick = () => handleSearch(true);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch(true);
    });


    // --- Modal Logic ---

    // Open View
    window.openViewModal = async (id) => {
        try {
            const response = await fetch(`api/post.php?id=${id}`);
            if (!response.ok) throw new Error('Post not found');
            const item = await response.json();

            // Update View
            viewTitle.innerText = item.title; // Text is already mostly safe, but innerText escapes again which is good
            viewAuthor.innerText = item.author;
            viewDate.innerText = item.date;
            viewContent.innerText = item.content; // Use innerText to avoid XSS if data was raw HTML

            // Update local view count immediately for UI
            const localIndex = allReviews.findIndex(r => r.id == id);
            if (localIndex !== -1) {
                allReviews[localIndex].views = item.views;
                renderBoard(); // Reflect view count change
            }

            // Buttons
            editBtnModal.onclick = () => openEditModal(item);
            deleteBtnModal.onclick = () => deletePost(item.id);

            viewModal.style.display = 'block';
        } catch (error) {
            alert('게시글을 불러올 수 없습니다.');
        }
    };

    // Open Write (Create)
    writeBtn.onclick = () => {
        reviewForm.reset();
        editIdInput.value = '';
        formTitle.innerText = "후기 작성";
        writeModal.style.display = 'block';
    };

    // Open Edit
    function openEditModal(item) {
        const inputPw = prompt("게시글 비밀번호를 입력하세요:", "");
        if (!inputPw) return;

        // Since we don't have the PW on the client, we can't verify locally.
        // But for UI flow, let's just let them open the form, and the Server will reject save if PW wrong.
        // OR: We can store the inputted PW to send with request.
        // For better UX, we might just assume they know it and put it in the form.
        // The previous logic verified against local data. Now we can't.
        // So: Pre-fill form, put inputPw into the password field? 
        // Or just ask them to fill the form including PW.

        viewModal.style.display = 'none';

        editIdInput.value = item.id;
        postTitle.value = item.title;
        postAuthor.value = item.author;
        postPw.value = inputPw; // Pre-fill with what they typed
        postContent.value = item.content;

        formTitle.innerText = "후기 수정";
        writeModal.style.display = 'block';
    }

    // Delete Post
    async function deletePost(id) {
        const inputPw = prompt("삭제하려면 비밀번호를 입력하세요:", "");
        if (!inputPw) return;

        if (!confirm("정말 삭제하시겠습니까?")) return;

        try {
            const response = await fetch('api/delete.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: id, pw: inputPw })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                alert("삭제되었습니다.");
                viewModal.style.display = 'none';
                loadReviews(); // Reload list
            } else {
                alert(result.error || "삭제 실패: 비밀번호를 확인해주세요.");
            }
        } catch (error) {
            alert("오류가 발생했습니다.");
        }
    }

    // Submit Form (Create/Edit)
    reviewForm.onsubmit = async (e) => {
        e.preventDefault();

        const title = postTitle.value;
        const author = postAuthor.value;
        const pw = postPw.value;
        const content = postContent.value;
        const editId = editIdInput.value;

        const url = editId ? 'api/update.php' : 'api/create.php';
        const bodyData = {
            title, author, pw, content
        };
        if (editId) bodyData.id = editId;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                alert(editId ? "수정되었습니다." : "등록되었습니다.");
                writeModal.style.display = 'none';
                reviewForm.reset();
                loadReviews(); // Reload list
            } else {
                alert(result.error || "처리에 실패했습니다. 비밀번호 등을 확인해주세요.");
            }
        } catch (error) {
            console.error(error);
            alert("서버 통신 오류가 발생했습니다.");
        }
    };

    // Close Modals
    closeModals.forEach(btn => {
        btn.onclick = () => {
            viewModal.style.display = 'none';
            writeModal.style.display = 'none';
        };
    });

    window.onclick = (e) => {
        if (e.target == viewModal) viewModal.style.display = 'none';
        if (e.target == writeModal) writeModal.style.display = 'none';
    };


    /* --- Init --- */
    loadReviews();

});
