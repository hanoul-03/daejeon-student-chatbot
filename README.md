# 대전 유학생 AI 안내 챗봇 (Gemini 무료 API 버전)

## 실행 순서

1. **압축 풀기**
   - `daejeon-student-chatbot.zip` 파일의 압축을 원하는 폴더(예: 바탕화면)에 풉니다.

2. **API 키 설정**
   - 폴더 안의 `.env.example` 파일 이름을 `.env`로 바꿉니다. (또는 `.env` 파일을 새로 만듭니다.)
   - 메모장으로 `.env` 파일을 열고 `GEMINI_API_KEY=` 뒤에 Google AI Studio에서 발급받은 API 키를 붙여넣고 저장합니다.

3. **패키지 설치 및 서버 실행**
   - 명령 프롬프트(cmd)에서 압축을 푼 폴더 경로로 이동한 뒤 아래 명령어를 순서대로 입력합니다.
   ```bash
   npm install
   npm start
   ```

4. **브라우저 접속**
   - 터미널에 `챗봇 서버가 실행되었습니다: http://localhost:3000` 메시지가 뜨면 브라우저에서 `http://localhost:3000`으로 접속합니다.
