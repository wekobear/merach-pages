# MERACH 新年运动习惯挑战

选择器材进入营地，依次上传开始、变化、进步三段运动视频。每段视频收到回执后计一次打卡。

[GitHub Pages 页面预览](https://wekobear.github.io/merach-pages/new-year-routine-quest-2027/) 支持浏览活动、选择器材和预览视频。实际接收文件需在本目录运行本地服务。

```sh
node serve-three-clips.mjs --port 45127 --data-dir "$HOME/Library/Application Support/MERACH Routine Quest/three-clip-preview"
```

打开 http://127.0.0.1:45127/ 体验完整打卡流程。
