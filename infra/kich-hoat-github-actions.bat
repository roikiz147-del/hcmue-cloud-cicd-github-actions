@echo off
chcp 65001 >nul
echo ====================================================================
echo KICH HOAT QUYEN WORKFLOW CHO GITHUB CLI VA DAY CI/CD LEN GITHUB
echo SV: Tran Hao Kiet - Khoa CNTT - Truong DHSP TP.HCM
echo ====================================================================
echo.
echo Buoc 1: Cap bo sung quyen 'workflow' chinh thuc cho GitHub CLI...
gh auth refresh -h github.com -s workflow
echo.
echo Buoc 2: Day commit chua .github/workflows/deploy-aws.yml len GitHub...
cd /d "%~dp0\.."
git push origin main
echo.
echo Hoan tat! Mo trinh duyet xem GitHub Actions chay tu dong tai:
echo https://github.com/roikiz147-del/hcmue-cloud-cicd-github-actions/actions
pause
