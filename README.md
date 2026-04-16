# OpenClaw Tools

OpenClaw용 유틸리티 도구 모음

## 포함 도구

### 1. YouTube Summarizer

YouTube 영상의 자막과 메타데이터를 추출합니다.

```bash
cd youtube-summarizer
npm install
node index.mjs <youtube-url>
```

**필요 설정**: Apify API 토큰
- 환경변수: `APIFY_API_TOKEN`
- 또는 파일: `~/.config/apify/api_key`

### 2. GitHub Trend Agent

OpenClaw cron job 기반 GitHub 트렌드 조사 에이전트입니다.
프롬프트 예제는 `github-trend-agent/README.md` 참조.

## 라이선스

MIT
