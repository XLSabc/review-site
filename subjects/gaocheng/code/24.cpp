// 24　什么时候停止，返回时先算谁
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int fac(int n){
    if(n==0) return 1;
    return fac(n-1)*n;
}
int main(){
    cout<<fac(0)<<" "<<fac(3);
    return 0;
}
