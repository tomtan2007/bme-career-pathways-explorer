"""Bundle src/ into one self-contained page: python3 build.py"""
from pathlib import Path
h=Path(__file__).parent; r=lambda f:(h/f).read_text(encoding='utf-8')
page=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BME Career Pathways Explorer (unofficial prototype)</title>
<meta name="description" content="Answer eight questions to see which BME careers fit you, then draft a plan for your 21 depth credits. An unofficial student prototype.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7'/%3E%3Cpath d='M8 11h16' stroke='%23FFE99A' stroke-width='4'/%3E%3Cpath d='M8 21h9' stroke='%23BFDCF8' stroke-width='4'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap" rel="stylesheet">
<style>
{r('style.css')}</style>
</head>
<body>
<header class="top"><div class="wrap"><button class="brand" data-a="go" data-v="home">BME Career Pathways Explorer</button><nav class="nav" id="nav" aria-label="Sections"></nav></div></header>
<main id="main"></main>
<footer class="wrap ft">Unofficial prototype with course data from December 15, 2026. Confirm every course with <a href="mailto:bme-advising@umich.edu">bme-advising@umich.edu</a>. Your answers are never sent anywhere and clear when you close the tab.</footer>
<div class="live" id="live" role="status"></div>
<dialog id="ed" aria-labelledby="ed-h"></dialog>
<script>
const COURSES={r('courses.json')};
{r('content.js')}
{r('logic.js')}
{r('app.js')}</script>
</body>
</html>
'''
(h.parent/'index.html').write_text(page,encoding='utf-8'); print(len(page)//1024,'KB')
