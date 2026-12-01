// 声明 Declarative Pipeline；Jenkins 从这里开始解析流水线。
pipeline {
    // agent 表示流水线在哪台 Jenkins 节点上执行。
    agent any // any 表示选择任意一个可用节点；该节点必须安装 Docker 和 shell。

    // options 配置本次流水线的通用行为。
    options {
        // 为控制台日志加上时间戳，方便定位构建和压测耗时。
        timestamps()
        // 禁止同一个 Job 并发执行，避免两个构建使用相同 Docker 容器名。
        disableConcurrentBuilds()
    }

    // parameters 定义 Jenkins 页面中“Build with Parameters”可选的参数。
    parameters {
        // choice 创建下拉框；选择的值会保存到 params.TARGET_ENV 和环境变量 TARGET_ENV。
        choice(name: 'TARGET_ENV', choices: ['dev', 'prod'], description: 'Value passed to k6 as the ENV variable.')
    }

    // environment 定义可供后续 shell 命令和 Groovy 使用的环境变量。
    environment {
        // 构造 Docker 镜像标签；BUILD_NUMBER 是 Jenkins 自动提供的本次构建编号。
        K6_IMAGE = "k6-framework:${BUILD_NUMBER}"
        // 构造本次压测容器名；后续 docker run、docker cp、docker rm 都使用它。
        K6_CONTAINER_NAME = "k6-report-${BUILD_NUMBER}"
    }

    // stages 按顺序定义流水线的主要执行阶段。
    stages {
        // 第一个阶段：准备干净代码工作区。
        stage('Checkout') {
            // steps 是该阶段需要顺序执行的 Jenkins 步骤。
            steps {
                // 删除当前 workspace 的旧文件，避免上一次构建的报告被误归档。
                deleteDir()
                // 根据 Job 配置的 Git 仓库和分支拉取当前触发构建的提交。
                checkout scm
            }
        }

        // 第二个阶段：把仓库内的 Dockerfile 构建为可执行 k6 镜像。
        stage('Build k6 image') {
            // steps 包含本阶段的实际命令。
            steps {
                // sh 在 Linux Jenkins Agent 上执行多行 POSIX shell 脚本。
                sh '''#!/bin/sh
                    # set -e：任意命令失败时立即退出；set -u：使用未定义变量时失败。
                    set -eu
                    # 使用当前仓库根目录的 Dockerfile 构建镜像，并打上本次构建的唯一标签。
                    docker build --tag "$K6_IMAGE" .
                '''
            }
        }

        // 第三个阶段：运行指定 k6 脚本，并在失败时也尽力保存报告。
        stage('Run k6 scenario') {
            // steps 包含本阶段的实际命令。
            steps {
                // script 允许在 Declarative Pipeline 中使用 Groovy 变量、if 判断等命令式逻辑。
                script {
                    // returnStatus: true 让 sh 返回退出码，而不是遇到非 0 退出码立即终止流水线。
                    def k6ExitCode = sh(
                        // script 参数是交给 Linux shell 执行的多行脚本。
                        script: '''#!/bin/sh
                            # set -u：避免因为变量拼写错误而执行错误的 Docker 命令。
                            set -u
                            # 创建 Jenkins 工作区中的报告目录；-p 表示目录已存在时不报错。
                            mkdir -p artifacts/k6-reports
                            # 启动容器：--name 指定容器名，--env 把 Jenkins 参数传给 k6 的 __ENV.ENV。
                            # 镜像默认 CMD 会执行：k6 run scripts/testGetRatingsWithTag.js。
                            docker run --name "$K6_CONTAINER_NAME" --env "ENV=$TARGET_ENV" "$K6_IMAGE"
                        ''',
                        // 将 docker run 的退出码赋给 k6ExitCode，供复制报告后再决定构建结果。
                        returnStatus: true
                    )

                    // 即使压测阈值失败，容器仍保留，因此现在可以从中复制 HTML 和 JSON 报告。
                    sh '''#!/bin/sh
                        # set -u：确保容器名变量缺失时不会继续执行。
                        set -u
                        # 将容器 reports 目录的“内容”复制到 Jenkins 的 artifacts/k6-reports 目录。
                        # || true 表示复制失败时不中断；原始 k6 退出码仍由下方 if 判断。
                        docker cp "$K6_CONTAINER_NAME:/app/k6-framework/reports/." artifacts/k6-reports/ || true
                    '''

                    // k6 返回非 0 通常代表阈值失败或执行错误。
                    if (k6ExitCode != 0) {
                        // 显式将 Jenkins 构建标记为失败，但此时报告已经复制完成。
                        error("k6 exited with code ${k6ExitCode}; inspect the archived report for details.")
                    }
                }
            }
        }
    }

    // post 定义整个流水线结束后执行的动作，无论前面成功还是失败。
    post {
        // always 表示无条件执行，因此阈值失败时报告仍能被保存。
        always {
            // 把报告作为 Jenkins Artifact 归档，可从构建详情页下载。
            // allowEmptyArchive: true 避免 k6 在启动前失败时因没有报告掩盖原始错误。
            archiveArtifacts artifacts: 'artifacts/k6-reports/**/*', allowEmptyArchive: true
            // 再执行一段 shell 清理逻辑。
            sh '''#!/bin/sh
                # 尝试强制删除容器；若容器不存在，重定向错误并用 || true 保证清理阶段成功结束。
                docker rm -f "$K6_CONTAINER_NAME" >/dev/null 2>&1 || true
            '''
        }
    }
}
