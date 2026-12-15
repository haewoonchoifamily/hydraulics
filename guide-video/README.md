# 사용설명 동영상 만들기

앱을 실제로 조작하며 한 프레임씩 찍고, 음성과 자막을 붙여 1920×1080 MP4를 만듭니다.

```
python make.py uz              # 전체 (결과: 유공압실습_사용설명_uz.mp4, 같은 이름의 .srt)
python make.py uz run,check    # 일부 장면만 시험 (build/test.mp4)
```

- 대본은 `script_uz.py`에 있습니다. 다른 언어는 같은 모양의 `script_언어.py`를 만들면 됩니다.
- 필요한 것: Chrome, ffmpeg, Python의 playwright, edge-tts(인터넷 연결), Pillow.
- `build/`는 중간 결과라 지워도 됩니다. MP4는 저장소에 넣지 않습니다.
