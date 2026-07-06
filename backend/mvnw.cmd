@REM ----------------------------------------------------------------------------
@REM Lightweight Maven Wrapper batch script for Windows
@REM ----------------------------------------------------------------------------
@echo off
setlocal

set "MVN_VERSION=3.9.6"
set "M2_DIR=%USERPROFILE%\.m2\wrapper\dists"

if not exist "%M2_DIR%\apache-maven-%MVN_VERSION%" (
    echo Downloading Maven %MVN_VERSION%...
    if not exist "%M2_DIR%" mkdir "%M2_DIR%"
    powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; (New-Object System.Net.WebClient).DownloadFile('https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MVN_VERSION%/apache-maven-%MVN_VERSION%-bin.zip', '%TEMP%\maven.zip')"
    echo Extracting Maven...
    powershell -Command "Expand-Archive -Path '%TEMP%\maven.zip' -DestinationPath '%M2_DIR%'"
    del "%TEMP%\maven.zip"
)

for /d %%i in ("%M2_DIR%\apache-maven-%MVN_VERSION%*") do set "M2_HOME=%%i"

set "MAVEN_CMD_LINE_ARGS=%*"
call "%M2_HOME%\bin\mvn.cmd" %MAVEN_CMD_LINE_ARGS%
