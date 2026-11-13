// Define a Declarative Pipeline that Jenkins can load directly from the repository root.
pipeline {
    // Use any available Linux-capable Jenkins agent with Docker CLI access.
    agent any

    // Add timestamps to logs and prevent concurrent builds from sharing a container name.
    options {
        timestamps()
        disableConcurrentBuilds()
    }

    // Let a user select the existing framework environment before starting the build.
    parameters {
        choice(name: 'TARGET_ENV', choices: ['dev', 'prod'], description: 'Value passed to k6 as the ENV variable.')
    }

    // Define reusable values for Docker commands and report collection.
    environment {
        K6_IMAGE = "k6-framework:${BUILD_NUMBER}"
        K6_CONTAINER_NAME = "k6-report-${BUILD_NUMBER}"
    }

    // Execute checkout, image build, test run, and report collection in sequence.
    stages {
        // Retrieve the exact commit that triggered this Jenkins build.
        stage('Checkout') {
            steps {
                // Remove files left by an earlier build, including ignored report artifacts.
                deleteDir()
                // Check out the repository after the workspace is clean.
                checkout scm
            }
        }

        // Build an image containing the checked-out k6 framework and its selected default script.
        stage('Build k6 image') {
            steps {
                sh '''#!/bin/sh
                    # Stop immediately if the Docker build cannot complete.
                    set -eu
                    # Build from the repository root, where Dockerfile is located.
                    docker build --tag "$K6_IMAGE" .
                '''
            }
        }

        // Run the fixed testGetRatingsWithTag scenario and copy its reports even if thresholds fail.
        stage('Run k6 scenario') {
            steps {
                script {
                    // Keep the k6 exit code so report files can still be copied after a failed threshold.
                    def k6ExitCode = sh(
                        script: '''#!/bin/sh
                            # Fail on unset variables while allowing Jenkins to capture k6's exit code.
                            set -u
                            # Create a clean Jenkins artifact directory outside the Docker container.
                            mkdir -p artifacts/k6-reports
                            # Run the image default command and pass the selected k6 environment into it.
                            docker run --name "$K6_CONTAINER_NAME" --env "ENV=$TARGET_ENV" "$K6_IMAGE"
                        ''',
                        returnStatus: true
                    )

                    // Copy HTML and JSON summary files from the stopped container to the Jenkins workspace.
                    sh '''#!/bin/sh
                        # Do not mask the original k6 result if Docker cannot copy a partial report.
                        set -u
                        # Copy the contents, rather than the reports folder itself, into the artifact location.
                        docker cp "$K6_CONTAINER_NAME:/app/k6-framework/reports/." artifacts/k6-reports/ || true
                    '''

                    // Mark the Jenkins build as failed only after reports have been collected.
                    if (k6ExitCode != 0) {
                        error("k6 exited with code ${k6ExitCode}; inspect the archived report for details.")
                    }
                }
            }
        }
    }

    // Always preserve reports and remove the stopped container after the pipeline finishes.
    post {
        always {
            // Archive the HTML and JSON files so they can be downloaded from the Jenkins build page.
            archiveArtifacts artifacts: 'artifacts/k6-reports/**/*', allowEmptyArchive: true
            // Remove the named test container; ignore the case where Docker never created it.
            sh '''#!/bin/sh
                # Keep workspace cleanup independent from Docker container cleanup.
                docker rm -f "$K6_CONTAINER_NAME" >/dev/null 2>&1 || true
            '''
        }
    }
}
