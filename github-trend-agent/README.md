# GitHub Trend Agent

OpenClaw cron job 기반 GitHub 트렌드 조사 에이전트입니다.

## 설정 방법

OpenClaw의 `~/.openclaw/cron/jobs.json`에 다음과 같이 추가합니다.

## 예제 프롬프트

### tech-briefing (AI/SW 분야)

```
테크 브리핑 시간!

**관심 분야**: AI, IT/SW, Python, JavaScript, Rust, TypeScript

**할 일**:
1. GitHub 트렌드 3개 (위 분야 관련)
2. 업계 뉴스 3개
3. 언어별 하이라이트 프로젝트 (Python, JavaScript, Rust, TypeScript 각 1개)
4. 딥다이브: 위 중 하나 선정해서 왜 주목할만한지, 어떻게 활용할 수 있는지 인사이트 설명
5. 중복 체크: memory/tech-briefing-history.md 참조해서 이미 다룬 건 제외
6. 결과를 tech-briefing-history.md에 추가 기록
7. Telegram으로 전달

**형식:**
- 트렌드: 제목 + 2-3줄 설명 + URL 필수!
- 뉴스: 제목 + 2-3줄 설명 + 출처 URL 필수!
- 언어별: 프로젝트명 + 2-3줄 설명 + GitHub URL 필수!
- 딥다이브: 3-4문단 + 관련 URL 필수!
```

### hw-eda-briefing (반도체/EDA 분야)

```
반도체/하드웨어/EDA 브리핑 시간!

**분야**: 반도체, 하드웨어 설계, EDA, RTL, ASIC, FPGA, 칩 설계

**할 일**:
1. 업계 뉴스 5개 (신제품, 인수합병, 기술 발표 등)
2. GitHub 트렌드 - EDA/HDL 관련 프로젝트 3개
3. 딥다이브: 하나 선정해서 인사이트 설명
4. 중복 체크: memory/tech-briefing-history.md 참조
5. 결과를 tech-briefing-history.md에 추가 기록
6. Telegram으로 전달

**형식:**
- 뉴스: 제목 + 한줄 설명 + 출처 URL 필수!
- 프로젝트: 이름 + 설명 + GitHub URL 필수!
- 딥다이브: 2-3문단 + 관련 URL 필수!
```

## cron job 예제 설정

```json
{
  "id": "your-job-id",
  "agentId": "main",
  "name": "tech-briefing",
  "enabled": true,
  "schedule": {
    "kind": "cron",
    "expr": "0 */3 * * *",
    "tz": "UTC"
  },
  "sessionTarget": "isolated",
  "wakeMode": "now",
  "payload": {
    "kind": "agentTurn",
    "message": "프롬프트 내용...",
    "timeoutSeconds": 1800
  },
  "delivery": {
    "mode": "announce",
    "channel": "telegram",
    "to": "your-telegram-id"
  }
}
```
