// contains controllers for matchmaking , like geting a question geting testcases and shit
import questionsArray from "../data/questions.json" assert { type: "json" }; // this assert is to tell the node modules that you are importing a json file
import testCasesArray from "../data/testcases.json" assert { type: "json" };
export const getQuestions = (req, res) => {
  try {
    // Generate random index (0 to questionsArray.length - 1)
    const randomIndex = Math.floor(Math.random() * questionsArray.length);
    const singleQues = questionsArray[randomIndex];

    return res.status(200).json({
      success: true,
      data: singleQues,
    });
  } catch (err) {
    console.error("Error in getQuestions:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// expects the questionId to get the testcases for that same question
// and sends back the testcases as json response
export const getTestCases = (req, res) => {
  try {
    const questionIndex = req.params.questionIndex;
    const testCase = testCasesArray[questionIndex];
    return res.status(200).json({
      success: true,
      data: testCase,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "failed getting testcases",
    });
  }
};
