package com.myapp

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import org.opencv.core.CvType
import org.opencv.core.Mat

class OpenCVModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        init {
            System.loadLibrary("opencv_java4") // load OpenCV native lib
        }
    }


    @ReactMethod
    fun convertToGray(imagePath: String, promise: Promise) {
        try {
            val src = org.opencv.imgcodecs.Imgcodecs.imread(imagePath)
            if (src.empty()) {
                promise.reject("OpenCV_ERROR", "Could not load image at $imagePath")
                return
            }

            val gray = Mat()
            org.opencv.imgproc.Imgproc.cvtColor(src, gray, org.opencv.imgproc.Imgproc.COLOR_BGR2GRAY)

            // Save result in same folder with "_gray"
            val outPath = imagePath.replace(".jpg", "_gray.jpg").replace(".png", "_gray.png")
            org.opencv.imgcodecs.Imgcodecs.imwrite(outPath, gray)

            promise.resolve(outPath)  // return the new file path
        } catch (e: Exception) {
            promise.reject("OpenCV_ERROR", e)
        }
    }


    override fun getName(): String {
        return "OpenCVModule"
    }

    @ReactMethod
    fun getOpenCVVersion(promise: Promise) {
        try {
            val mat = Mat.eye(3, 3, CvType.CV_8UC1)
            promise.resolve("OpenCV is working. Matrix: ${mat.dump()}")
        } catch (e: Exception) {
            promise.reject("OpenCV_ERROR", e)
        }
    }
}
